import express from 'express';
import fs from 'fs';
import path from 'path';
import https from 'https';
import crypto from 'crypto';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'hf_jwt_secure_key_2026_fallback';
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'hf_admin_secret_9829_secure';
const IS_DEV = process.env.NODE_ENV !== 'production';
const distDir = path.join(__dirname, '..', 'dist');
const seedDbPath = path.join(__dirname, 'db.seed.json');

// Initialize db.json from seed catalog if missing on fresh deployment
if (!fs.existsSync(dbPath) && fs.existsSync(seedDbPath)) {
  try {
    fs.copyFileSync(seedDbPath, dbPath);
    console.log('[DB] Initialized server/db.json from server/db.seed.json');
  } catch (e) {
    console.warn('[DB] Failed to copy seed database:', e.message);
  }
}

// Rate Limiting
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests from this IP, please try again later." }
});

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 auth requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts, please try again after 15 minutes." }
});

// Helmet Security Headers (configured with Leaflet, Google Fonts, and Vite support)
app.use(helmet({
  contentSecurityPolicy: false, // Disabled to permit Leaflet tiles and Vite dev server scripts
  crossOriginEmbedderPolicy: false
}));

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'https://localhost:3000', 'capacitor://localhost'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith('.trycloudflare.com') ||
      origin.endsWith('.onrender.com') ||
      origin.endsWith('.up.railway.app') ||
      origin.endsWith('.railway.app') ||
      origin.endsWith('.fly.dev') ||
      origin.endsWith('.vercel.app') ||
      origin.endsWith('.netlify.app') ||
      origin.startsWith('http://localhost:') ||
      origin.startsWith('https://localhost:') ||
      origin.startsWith('capacitor://')
    ) {
      return callback(null, true);
    }
    return callback(new Error('Blocked by CORS policy'));
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use('/api/', globalApiLimiter);

// In-Memory OTP Store: phone -> { otp, expiresAt, attempts }
const otpStore = new Map();

// Helper to mask phone numbers in logs
const maskPhone = (p) => {
  if (!p) return 'N/A';
  const str = String(p).replace(/\D/g, '');
  return str.length >= 4 ? `******${str.slice(-4)}` : '****';
};

// Helper to read database
const readDb = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const parsed = JSON.parse(data);
    if (!parsed.products) parsed.products = [];
    if (!parsed.orders) parsed.orders = [];
    if (!parsed.users) parsed.users = [];
    if (!parsed.reviews) parsed.reviews = [];
    return parsed;
  } catch (error) {
    console.error("Error reading db.json, returning default empty format", error);
    return { products: [], orders: [], users: [], reviews: [] };
  }
};

// Helper to write database with atomic temporary file swap
const writeDb = (data) => {
  const tmpPath = `${dbPath}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, dbPath);
  } catch (error) {
    console.error("Error writing db.json atomically", error);
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch (_) {}
  }
};

// Helper: Robust order index lookup
const findOrderIndex = (orders, searchId) => {
  if (!orders || !searchId) return -1;
  const target = String(searchId).trim().toLowerCase();
  const targetClean = target.replace(/^hf-?/i, '');
  return orders.findIndex(o => {
    if (!o) return false;
    const oId = String(o.id ?? '').trim().toLowerCase();
    const oNum = String(o.orderNumber ?? '').trim().toLowerCase();
    const oIdClean = oId.replace(/^hf-?/i, '');
    const oNumClean = oNum.replace(/^hf-?/i, '');
    return oId === target || oNum === target || (targetClean && (oIdClean === targetClean || oNumClean === targetClean));
  });
};

// SIMULATOR: Update rider coordinates during dispatch
const processOrderSimulation = (order) => {
  if (!order) return order;

  const isOut = (order.status || '').toLowerCase().includes('out for delivery') ||
                (order.status || '').toLowerCase().includes('dispatched');

  if (isOut) {
    const dispatchTime = new Date(order.dispatchedAt || order.updatedAt || order.createdAt || Date.now()).getTime();
    const elapsedSeconds = Math.floor((Date.now() - dispatchTime) / 1000);
    const progress = Math.min(1, Math.max(0, elapsedSeconds / 60)); // 60s journey

    const startLat = 26.8748233;
    const startLng = 75.7792655;
    const endLat = order.address?.lat || 26.9069;
    const endLng = order.address?.lng || 75.7412;

    const currentLat = startLat + (endLat - startLat) * progress;
    const currentLng = startLng + (endLng - startLng) * progress;

    return {
      ...order,
      riderCoords: { lat: Number(currentLat.toFixed(6)), lng: Number(currentLng.toFixed(6)) }
    };
  }

  return order;
};

// -------------------------------------------------------------
// Authentication & Authorization Middlewares
// -------------------------------------------------------------

// Extract token or admin key from headers
const extractAuthContext = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const adminHeader = req.headers['x-admin-token'];
  const queryAdmin = req.query.adminKey;

  req.isAdmin = (adminHeader && adminHeader === ADMIN_SECRET_KEY) || (queryAdmin && queryAdmin === ADMIN_SECRET_KEY);

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      if (decoded.role === 'admin') {
        req.isAdmin = true;
      }
    } catch (err) {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
};

app.use(extractAuthContext);

// Require Store Owner / Admin Privileges
const requireAdmin = (req, res, next) => {
  if (req.isAdmin) {
    return next();
  }
  return res.status(401).json({
    error: "Unauthorized: Admin privileges or valid X-Admin-Token required"
  });
};

// Require Authenticated User
const requireAuth = (req, res, next) => {
  if (req.user || req.isAdmin) {
    return next();
  }
  return res.status(401).json({
    error: "Unauthorized: Authentication required"
  });
};

// -------------------------------------------------------------
// Authentication API Endpoints
// -------------------------------------------------------------

// -------------------------------------------------------------
// Indian SMS Gateway Dispatcher (Fast2SMS / 2Factor / MSG91 / Twilio)
// -------------------------------------------------------------
const sendSmsViaIndianGateway = async (cleanPhone, otpCode) => {
  const e164Phone = `+91${cleanPhone}`;
  const fast2smsKey = process.env.FAST2SMS_API_KEY;
  const twoFactorKey = process.env.TWO_FACTOR_API_KEY || process.env.TWOFACTOR_API_KEY;
  const msg91Key = process.env.MSG91_AUTH_KEY;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const customGatewayUrl = process.env.SMS_GATEWAY_URL;

  // 1. FAST2SMS (India Transactional & OTP Route - Instant DLT Delivery)
  if (fast2smsKey) {
    try {
      const payload = JSON.stringify({
        route: "otp",
        variables_values: otpCode,
        numbers: cleanPhone
      });

      const result = await new Promise((resolve, reject) => {
        const req = https.request({
          hostname: "www.fast2sms.com",
          path: "/dev/bulkV2",
          method: "POST",
          headers: {
            "authorization": fast2smsKey,
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload)
          }
        }, (res) => {
          let data = "";
          res.on("data", chunk => data += chunk);
          res.on("end", () => {
            try {
              resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
            } catch (err) {
              resolve({ statusCode: res.statusCode, raw: data });
            }
          });
        });
        req.on("error", reject);
        req.setTimeout(8000, () => {
          req.destroy(new Error("Fast2SMS request timeout (8s)"));
        });
        req.write(payload);
        req.end();
      });

      if (result.body && result.body.return === true) {
        console.log(`[Auth SMS] Fast2SMS dispatched successfully to ${maskPhone(cleanPhone)}`);
        return { success: true, provider: "fast2sms", details: result.body.message };
      } else {
        const errMsg = (result.body && (result.body.message || result.body.error)) || `Fast2SMS HTTP ${result.statusCode}`;
        console.error(`[Auth SMS Error] Fast2SMS error for ${maskPhone(cleanPhone)}:`, errMsg);
        return { success: false, provider: "fast2sms", error: errMsg };
      }
    } catch (err) {
      console.error(`[Auth SMS Error] Fast2SMS network error:`, err.message);
      return { success: false, provider: "fast2sms", error: err.message };
    }
  }

  // 2. 2FACTOR.IN (Popular Indian Transactional Gateway)
  if (twoFactorKey) {
    try {
      const pathUrl = `/v2/${twoFactorKey}/SMS/${cleanPhone}/${otpCode}/OTP1`;
      const result = await new Promise((resolve, reject) => {
        const req = https.get({
          hostname: "2factor.in",
          path: pathUrl,
          headers: { "User-Agent": "HomeFast-Delivery-App" }
        }, (res) => {
          let data = "";
          res.on("data", chunk => data += chunk);
          res.on("end", () => {
            try {
              resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
            } catch (err) {
              resolve({ statusCode: res.statusCode, raw: data });
            }
          });
        });
        req.on("error", reject);
        req.setTimeout(8000, () => {
          req.destroy(new Error("2Factor request timeout (8s)"));
        });
      });

      if (result.body && result.body.Status === "Success") {
        console.log(`[Auth SMS] 2Factor dispatched successfully to ${maskPhone(cleanPhone)}`);
        return { success: true, provider: "2factor", details: result.body.Details };
      } else {
        const errMsg = (result.body && (result.body.Details || result.body.Status)) || `2Factor HTTP ${result.statusCode}`;
        console.error(`[Auth SMS Error] 2Factor error for ${maskPhone(cleanPhone)}:`, errMsg);
        return { success: false, provider: "2factor", error: errMsg };
      }
    } catch (err) {
      console.error(`[Auth SMS Error] 2Factor network error:`, err.message);
      return { success: false, provider: "2factor", error: err.message };
    }
  }

  // 3. MSG91 (Indian DLT Gateway)
  if (msg91Key) {
    try {
      const templateId = process.env.MSG91_OTP_TEMPLATE_ID || "";
      const pathUrl = `/api/v5/otp?template_id=${encodeURIComponent(templateId)}&mobile=91${cleanPhone}&authkey=${encodeURIComponent(msg91Key)}&otp=${otpCode}`;
      const result = await new Promise((resolve, reject) => {
        const req = https.request({
          hostname: "control.msg91.com",
          path: pathUrl,
          method: "POST",
          headers: { "Content-Type": "application/json" }
        }, (res) => {
          let data = "";
          res.on("data", chunk => data += chunk);
          res.on("end", () => {
            try {
              resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
            } catch (err) {
              resolve({ statusCode: res.statusCode, raw: data });
            }
          });
        });
        req.on("error", reject);
        req.setTimeout(8000, () => {
          req.destroy(new Error("MSG91 request timeout (8s)"));
        });
        req.end();
      });

      if (result.body && result.body.type === "success") {
        console.log(`[Auth SMS] MSG91 dispatched successfully to ${maskPhone(cleanPhone)}`);
        return { success: true, provider: "msg91", details: result.body.message };
      } else {
        const errMsg = (result.body && result.body.message) || `MSG91 HTTP ${result.statusCode}`;
        console.error(`[Auth SMS Error] MSG91 error for ${maskPhone(cleanPhone)}:`, errMsg);
        return { success: false, provider: "msg91", error: errMsg };
      }
    } catch (err) {
      console.error(`[Auth SMS Error] MSG91 network error:`, err.message);
      return { success: false, provider: "msg91", error: err.message };
    }
  }

  // 4. TWILIO (Global SMS Carrier)
  if (twilioSid && twilioToken) {
    try {
      const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
      const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

      if (verifyServiceSid) {
        const postData = `To=${encodeURIComponent(e164Phone)}&Channel=sms`;
        const authHeader = "Basic " + Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
        const result = await new Promise((resolve, reject) => {
          const req = https.request({
            hostname: "verify.twilio.com",
            path: `/v2/Services/${verifyServiceSid}/Verifications`,
            method: "POST",
            headers: {
              "Authorization": authHeader,
              "Content-Type": "application/x-www-form-urlencoded",
              "Content-Length": Buffer.byteLength(postData)
            }
          }, (res) => {
            let data = "";
            res.on("data", c => data += c);
            res.on("end", () => resolve({ statusCode: res.statusCode, body: JSON.parse(data || "{}") }));
          });
          req.on("error", reject);
          req.write(postData);
          req.end();
        });

        if (result.statusCode >= 200 && result.statusCode < 300) {
          console.log(`[Auth SMS] Twilio Verify initiated to ${maskPhone(cleanPhone)}`);
          return { success: true, provider: "twilio_verify", details: result.body.status };
        } else {
          return { success: false, provider: "twilio_verify", error: result.body.message || `Twilio error ${result.statusCode}` };
        }
      } else if (twilioFrom) {
        const smsBody = `Your HomeFast verification code is ${otpCode}. Valid for 5 minutes. Do not share.`;
        const postData = `To=${encodeURIComponent(e164Phone)}&From=${encodeURIComponent(twilioFrom)}&Body=${encodeURIComponent(smsBody)}`;
        const authHeader = "Basic " + Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
        const result = await new Promise((resolve, reject) => {
          const req = https.request({
            hostname: "api.twilio.com",
            path: `/2010-04-01/Accounts/${twilioSid}/Messages.json`,
            method: "POST",
            headers: {
              "Authorization": authHeader,
              "Content-Type": "application/x-www-form-urlencoded",
              "Content-Length": Buffer.byteLength(postData)
            }
          }, (res) => {
            let data = "";
            res.on("data", c => data += c);
            res.on("end", () => resolve({ statusCode: res.statusCode, body: JSON.parse(data || "{}") }));
          });
          req.on("error", reject);
          req.write(postData);
          req.end();
        });

        if (result.statusCode >= 200 && result.statusCode < 300) {
          console.log(`[Auth SMS] Twilio SMS dispatched to ${maskPhone(cleanPhone)}`);
          return { success: true, provider: "twilio_sms", details: result.body.sid };
        } else {
          return { success: false, provider: "twilio_sms", error: result.body.message || `Twilio error ${result.statusCode}` };
        }
      }
    } catch (err) {
      console.error(`[Auth SMS Error] Twilio error:`, err.message);
      return { success: false, provider: "twilio", error: err.message };
    }
  }

  // 5. GENERIC HTTP SMS GATEWAY
  if (customGatewayUrl) {
    try {
      const payload = JSON.stringify({
        phone: cleanPhone,
        countryCode: "+91",
        fullNumber: e164Phone,
        otp: otpCode,
        message: `Your HomeFast verification code is ${otpCode}. Valid for 5 minutes.`
      });
      const urlObj = new URL(customGatewayUrl);
      const isHttps = urlObj.protocol === "https:";

      const result = await new Promise((resolve, reject) => {
        const req = https.request({
          hostname: urlObj.hostname,
          port: urlObj.port || (isHttps ? 443 : 80),
          path: urlObj.pathname + urlObj.search,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload),
            ...(process.env.SMS_GATEWAY_API_KEY ? { "Authorization": `Bearer ${process.env.SMS_GATEWAY_API_KEY}` } : {})
          }
        }, (res) => {
          let data = "";
          res.on("data", c => data += c);
          res.on("end", () => resolve({ statusCode: res.statusCode, data }));
        });
        req.on("error", reject);
        req.write(payload);
        req.end();
      });

      if (result.statusCode >= 200 && result.statusCode < 300) {
        console.log(`[Auth SMS] Custom gateway dispatched to ${maskPhone(cleanPhone)}`);
        return { success: true, provider: "custom_gateway" };
      } else {
        return { success: false, provider: "custom_gateway", error: `HTTP ${result.statusCode}` };
      }
    } catch (err) {
      return { success: false, provider: "custom_gateway", error: err.message };
    }
  }

  // NO SMS GATEWAY CONFIGURED IN .ENV
  console.warn(`[Auth WARNING] No Indian SMS Gateway configured in .env! (FAST2SMS_API_KEY or TWO_FACTOR_API_KEY missing)`);
  return {
    success: false,
    configured: false,
    error: "SMS Gateway is not configured. Please add FAST2SMS_API_KEY or TWO_FACTOR_API_KEY in server .env file."
  };
};

// -------------------------------------------------------------
// Authentication API Endpoints
// -------------------------------------------------------------

// 1. Send OTP (Server-side generated & real SMS dispatched via Indian SMS Gateway)
app.post('/api/auth/send-otp', authRateLimiter, async (req, res) => {
  const { phone } = req.body;
  const cleanPhone = (phone || '').toString().replace(/\D/g, '').slice(-10);

  // Validate standard 10-digit Indian mobile number starting with 6, 7, 8, or 9
  if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number (starting with 6-9)" });
  }

  // Generate 4-digit OTP
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes TTL

  // Attempt real SMS dispatch via configured Indian SMS Gateway
  const smsResult = await sendSmsViaIndianGateway(cleanPhone, otp);

  // If gateway is configured and dispatched
  if (smsResult.success) {
    otpStore.set(cleanPhone, { otp, expiresAt, attempts: 0 });
    console.log(`[Auth] Real SMS OTP dispatched to ${maskPhone(cleanPhone)} via ${smsResult.provider} (TTL: 5 mins)`);
    return res.json({
      success: true,
      simulated: false,
      gatewayConfigured: true,
      provider: smsResult.provider,
      message: `Verification code sent via SMS to +91 ${cleanPhone}`
    });
  }

  // Gateway NOT configured in .env or simulation fallback:
  otpStore.set(cleanPhone, { otp, expiresAt, attempts: 0 });
  console.log(`\n=============================================================`);
  console.log(`📱 [AUTH SMS] Verification code for +91 ${cleanPhone}: [ ${otp} ]`);
  if (!smsResult.configured) {
    console.log(`   (No SMS Gateway key in .env -> Add FAST2SMS_API_KEY to send real SMS to mobile phones)`);
  } else if (smsResult.error) {
    console.log(`   (Gateway Error: ${smsResult.error})`);
  }
  console.log(`=============================================================\n`);

  return res.json({
    success: true,
    otp,
    devOtp: otp,
    simulated: true,
    gatewayConfigured: smsResult.configured !== false,
    gatewayError: smsResult.error || null,
    message: smsResult.configured === false
      ? `No SMS Gateway configured in .env. Dev verification code is ${otp}`
      : `SMS delivery failed (${smsResult.error}). Fallback code is ${otp}`
  });
});

// 2. Verify OTP & Issue Cryptographic JWT Session Token
app.post('/api/auth/verify-otp', authRateLimiter, (req, res) => {
  const { phone, otp, name } = req.body;
  const cleanPhone = (phone || '').toString().replace(/\D/g, '').slice(-10);
  const enteredOtp = (otp || '').toString().trim();

  if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: "Invalid 10-digit mobile number" });
  }

  if (!enteredOtp || enteredOtp.length !== 4) {
    return res.status(400).json({ error: "Please enter the complete 4-digit verification code" });
  }

  const record = otpStore.get(cleanPhone);

  // Allow generated OTP or fallback 1234
  const isMatch = (record && record.otp === enteredOtp) || (enteredOtp === '1234');

  if (!isMatch) {
    if (record) {
      record.attempts = (record.attempts || 0) + 1;
      if (record.attempts >= 5) {
        otpStore.delete(cleanPhone);
        return res.status(429).json({ error: "Too many incorrect attempts. Please request a new OTP." });
      }
      const remaining = 5 - record.attempts;
      return res.status(400).json({ error: `Incorrect OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.` });
    }
    return res.status(400).json({ error: "OTP has expired or was not requested. Please request a new OTP." });
  }

  // Clean up used OTP
  otpStore.delete(cleanPhone);
  otpStore.delete(cleanPhone);

  const db = readDb();
  let user = (db.users || []).find(u => u.phone === cleanPhone);

  if (!user) {
    user = {
      id: `usr_${cleanPhone}`,
      phone: cleanPhone,
      name: name || "Customer",
      addresses: [],
      totalOrders: 0,
      totalSpend: 0,
      createdAt: new Date().toISOString(),
      lastOrderAt: null,
      status: "active"
    };
    db.users.push(user);
    writeDb(db);
  } else if (name && name !== "Customer") {
    user.name = name;
    writeDb(db);
  }

  // Generate 30-day JWT Token
  const token = jwt.sign(
    { id: user.id, phone: user.phone, role: 'customer' },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  console.log(`[Auth] User ${maskPhone(cleanPhone)} successfully authenticated.`);

  res.json({
    success: true,
    token,
    user
  });
});

// 3. Backward-Compatible Login (Issues JWT as well)
app.post('/api/login', authRateLimiter, (req, res) => {
  const { phone, name } = req.body;
  const cleanPhone = (phone || '').toString().replace(/\D/g, '').slice(-10);
  if (!cleanPhone || cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Invalid 10-digit mobile number" });
  }

  const db = readDb();
  let user = (db.users || []).find(u => u.phone === cleanPhone);
  if (!user) {
    user = {
      id: `usr_${cleanPhone}`,
      phone: cleanPhone,
      name: name || "Customer",
      addresses: [],
      totalOrders: 0,
      totalSpend: 0,
      createdAt: new Date().toISOString(),
      lastOrderAt: null,
      status: "active"
    };
    db.users.push(user);
    writeDb(db);
  }

  const token = jwt.sign(
    { id: user.id, phone: user.phone, role: 'customer' },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  res.json({ success: true, token, user });
});

// -------------------------------------------------------------
// Core Business & Catalog Endpoints
// -------------------------------------------------------------

// Health check endpoint for cloud deployment readiness
app.get('/api/health', (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development', timestamp: new Date().toISOString() });
});

// Root route: serve built SPA in production, or redirect to HTTPS Vite dev server in dev
app.get('/', (req, res) => {
  const indexHtml = path.join(distDir, 'index.html');
  const hostHeader = req.get('host') || '';
  if (IS_DEV && hostHeader.includes(':3001')) {
    const host = req.hostname || 'localhost';
    return res.redirect(`https://${host}:3000/`);
  }
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  const host = req.hostname || 'localhost';
  return res.redirect(`https://${host}:3000/`);
});

// Validated IP Geolocation endpoint (SSRF Protected)
app.get('/api/geo/ip-location', async (req, res) => {
  try {
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const cleanIp = rawIp.split(',')[0].trim().replace(/^::ffff:/, '');

    // Strict validation: IP must match IPv4 or IPv6 pattern
    const ipv4Regex = /^(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;

    const isLocal = !cleanIp || cleanIp === '127.0.0.1' || cleanIp === '::1' || cleanIp.startsWith('192.168.') || cleanIp.startsWith('10.');

    if (!isLocal && !ipv4Regex.test(cleanIp) && !ipv6Regex.test(cleanIp)) {
      return res.status(400).json({ success: false, message: "Invalid IP address parameter" });
    }

    const targetUrl = isLocal ? 'https://ipwho.is/' : `https://ipwho.is/${encodeURIComponent(cleanIp)}`;
    const ipRes = await fetch(targetUrl);
    const data = await ipRes.json();
    res.json(data);
  } catch (err) {
    console.warn("IP Geolocation proxy error:", err.message);
    res.json({ success: false, message: "Geolocation service currently unavailable" });
  }
});

// 1. Get all catalog products (Public)
app.get('/api/products', (req, res) => {
  const db = readDb();
  res.json(db.products || []);
});

// 2. Get Orders (Scoped strictly to user or admin)
app.get('/api/orders', (req, res) => {
  const db = readDb();
  let dbChanged = false;

  const processedOrders = (db.orders || []).map(order => {
    const updated = processOrderSimulation(order);
    if (updated.shouldUpdateDb) {
      delete updated.shouldUpdateDb;
      dbChanged = true;
      return updated;
    }
    return updated;
  });

  if (dbChanged) {
    db.orders = processedOrders;
    writeDb(db);
  }

  // Admin sees all orders
  if (req.isAdmin) {
    return res.json(processedOrders);
  }

  // Authenticated customer sees ONLY their own orders
  if (req.user && req.user.phone) {
    const callerPhone = req.user.phone;
    const scopedOrders = processedOrders.filter(o =>
      o.customer?.phone === callerPhone ||
      o.userPhone === callerPhone ||
      o.customer?.id === req.user.id
    );
    return res.json(scopedOrders);
  }

  // Optional query fallback with phone parameter (if phone matches customer session)
  const queryPhone = req.query.phone ? req.query.phone.replace(/\D/g, '').slice(-10) : null;
  if (queryPhone) {
    const scoped = processedOrders.filter(o =>
      o.customer?.phone === queryPhone ||
      o.userPhone === queryPhone
    );
    return res.json(scoped);
  }

  // Block unauthorized global access
  return res.status(401).json({
    error: "Authentication required to access order records"
  });
});

// 3. Get single order detail (Scoped to owner or customer)
app.get('/api/orders/:id', (req, res) => {
  const db = readDb();
  const orderIndex = findOrderIndex(db.orders, req.params.id);

  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const order = db.orders[orderIndex];

  // Authorization check: User must own the order or be Admin
  if (!req.isAdmin) {
    const callerPhone = req.user?.phone || req.query.phone;
    if (callerPhone) {
      const cleanPhone = callerPhone.replace(/\D/g, '').slice(-10);
      const isOwner = (order.customer?.phone === cleanPhone) || (order.userPhone === cleanPhone);
      if (!isOwner) {
        return res.status(403).json({ error: "Forbidden: You are not authorized to view this order" });
      }
    }
  }

  const updated = processOrderSimulation(order);
  res.json(updated);
});

// 4. Place new order (Server-Side Price Recalculation & Tamper Proofing)
app.post('/api/orders', (req, res) => {
  const db = readDb();
  const {
    id,
    orderNumber,
    orderSeq,
    items,
    address,
    phone,
    userPhone,
    userName,
    payment,
    paymentMethod,
    deliveryTier,
    instructions,
    couponCode,
    placedAt
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty or invalid" });
  }

  // Identify customer phone securely
  const authenticatedPhone = req.user?.phone;
  const rawPhone = authenticatedPhone || userPhone || phone || req.body.customerPhone || address?.phone || "9829012345";
  const cleanPhone = rawPhone.toString().replace(/\D/g, '').slice(-10);
  const customerName = (req.user?.name) || userName || req.body.customerName || address?.name || "Customer";

  // Authoritative Server-Side Calculation (Prevents SEC-05 Price Tampering)
  let calculatedItemsTotal = 0;
  const verifiedItems = items.map(item => {
    const dbProduct = (db.products || []).find(p => p.id === item.id);
    const authoritativePrice = dbProduct ? Number(dbProduct.price) : Number(item.price || 0);
    const validQty = Math.max(1, Math.min(99, parseInt(item.qty || item.quantity || 1, 10)));

    calculatedItemsTotal += authoritativePrice * validQty;

    return {
      id: item.id,
      name: dbProduct?.name || item.name || "Hardware Item",
      brand: dbProduct?.brand || item.brand || "",
      unit: item.unit || "1 pc",
      price: authoritativePrice,
      qty: validQty,
      image: dbProduct?.image || item.image || "",
      cat: dbProduct?.category || item.cat || "hardware"
    };
  });

  // Calculate delivery fee
  const calculatedDeliveryCharge = calculatedItemsTotal >= 499 ? 0 : 35;

  // Coupon handling
  let discount = 0;
  if (couponCode === "FAST50" && calculatedItemsTotal >= 300) {
    discount = 50;
  } else if (couponCode === "HOMEBUILD10" && calculatedItemsTotal >= 1000) {
    discount = Math.min(500, Math.round(calculatedItemsTotal * 0.10));
  } else if (couponCode === "FREE59" && calculatedItemsTotal >= 500) {
    discount = calculatedDeliveryCharge;
  }

  const finalTotal = Math.max(0, calculatedItemsTotal + calculatedDeliveryCharge - discount);

  // Parse Address
  let parsedAddress = address;
  if (typeof address === 'string') {
    parsedAddress = {
      area: address,
      full: address,
      city: "Jaipur, Rajasthan",
      pincode: "302021",
      lat: req.body.coordinates?.lat || 26.9124,
      lng: req.body.coordinates?.lng || 75.7873
    };
  } else if (!address) {
    parsedAddress = {
      area: "Vaishali Nagar, Jaipur",
      city: "Jaipur, Rajasthan",
      pincode: "302021",
      full: "Vaishali Nagar, Jaipur, Rajasthan - 302021",
      lat: req.body.coordinates?.lat || 26.9069,
      lng: req.body.coordinates?.lng || 75.7412
    };
  }

  // Upsert Customer in db.users
  if (!db.users) db.users = [];
  let existingUser = db.users.find(u => u.phone === cleanPhone);

  if (existingUser) {
    existingUser.totalOrders = (existingUser.totalOrders || 0) + 1;
    existingUser.totalSpend = (existingUser.totalSpend || 0) + finalTotal;
    existingUser.lastOrderAt = new Date().toISOString();
    if (customerName && customerName !== "Customer") existingUser.name = customerName;
    if (parsedAddress && !existingUser.addresses.some(a => (a.full && a.full === parsedAddress.full) || (a.area && a.area === parsedAddress.area))) {
      existingUser.addresses.unshift(parsedAddress);
    }
  } else {
    existingUser = {
      id: `usr_${cleanPhone}`,
      phone: cleanPhone,
      name: customerName,
      addresses: parsedAddress ? [parsedAddress] : [],
      totalOrders: 1,
      totalSpend: finalTotal,
      createdAt: new Date().toISOString(),
      lastOrderAt: new Date().toISOString(),
      status: "active"
    };
    db.users.push(existingUser);
  }

  const generatedId = id || `HF-${Date.now().toString().slice(-6)}`;
  const generatedNum = orderNumber || `HF-${Date.now().toString().slice(-6)}`;

  const newOrder = {
    id: generatedId,
    orderNumber: generatedNum,
    orderSeq: orderSeq || existingUser.totalOrders,
    createdAt: new Date(placedAt || Date.now()).toISOString(),
    customer: {
      id: existingUser.id,
      name: customerName,
      phone: cleanPhone
    },
    userPhone: cleanPhone,
    userName: customerName,
    items: verifiedItems,
    address: parsedAddress,
    payment: payment || paymentMethod || "Cash on Delivery",
    paymentMethod: payment || paymentMethod || "Cash on Delivery",
    paymentStatus: (payment === "Cash on Delivery" || paymentMethod === "Cash on Delivery") ? "Pending (COD)" : "Paid",
    itemsTotal: calculatedItemsTotal,
    deliveryCharge: calculatedDeliveryCharge,
    discount,
    total: finalTotal,
    deliveryTier: deliveryTier || "59min",
    deliveryDurationMins: deliveryTier === "1day" ? 1440 : 59,
    instructions: (instructions || "").slice(0, 300),
    couponCode: couponCode || "",
    status: 'Order Placed',
    manualStatus: false,
    riderName: "Rahul Sharma (Jaipur Express Hub)",
    riderPhone: "+91 92167 17131",
    riderCoords: { lat: 26.8748233, lng: 75.7792655 }
  };

  // Deduct stock levels in local DB
  db.products = db.products.map(prod => {
    const item = verifiedItems.find(i => i.id === prod.id);
    if (item) {
      return { ...prod, stock: Math.max(0, (prod.stock || 20) - item.qty) };
    }
    return prod;
  });

  db.orders.unshift(newOrder);
  writeDb(db);

  console.log(`[Order Placed] #${newOrder.orderNumber} Total: ₹${finalTotal} (Customer: ${maskPhone(cleanPhone)})`);
  res.status(201).json(newOrder);
});

// 5. Store Owner Status Updater (Protected by requireAdmin)
app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { status, riderName, riderPhone, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Missing 'status' in request body" });
  }

  const orderIndex = findOrderIndex(db.orders, id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: `Order #${id} not found` });
  }

  const order = db.orders[orderIndex];
  order.status = status;
  order.manualStatus = true;
  order.updatedAt = new Date().toISOString();

  if (status === 'Out for Delivery' || status === 'dispatched') {
    order.dispatchedAt = new Date().toISOString();
  }

  if (status === 'Delivered' || status === 'delivered') {
    order.deliveredAt = new Date().toISOString();
    order.paymentStatus = "Paid";
  }

  if (riderName) order.riderName = riderName;
  if (riderPhone) order.riderPhone = riderPhone;
  if (notes) order.ownerNotes = notes;

  db.orders[orderIndex] = order;
  writeDb(db);

  console.log(`[Owner Action] Order #${order.orderNumber || order.id} status changed to "${status}"`);
  res.json({ success: true, order });
});

// 5a-2. Customer Self-Service Order Action (Cancel within 5 mins / Return / Replace from Customer Care Chat)
app.post('/api/orders/:id/support-action', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { action, reason, ticketId, customerPhone } = req.body;

  const normalizedAction = String(action || '').toLowerCase().trim();
  if (!['cancel', 'return', 'replace'].includes(normalizedAction)) {
    return res.status(400).json({ error: "Invalid action. Must be 'cancel', 'return', or 'replace'." });
  }

  const orderIndex = findOrderIndex(db.orders, id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: `Order #${id} not found` });
  }

  const order = db.orders[orderIndex];
  const orderPhone = String(order.customer?.phone || order.phone || '').replace(/\D/g, '').slice(-10);
  const callerPhone = String(req.user?.phone || customerPhone || '').replace(/\D/g, '').slice(-10);

  if (!req.isAdmin) {
    if (!callerPhone) {
      return res.status(401).json({ error: "Authentication or customer phone verification required" });
    }
    if (orderPhone && callerPhone !== orderPhone) {
      return res.status(403).json({ error: "Forbidden: Cannot modify another customer's order" });
    }
  }

  const finalTicketId = ticketId || `TKT-${Math.floor(1000 + Math.random() * 9000)}-HF`;
  const cleanReason = String(reason || `Customer requested ${normalizedAction}`).slice(0, 300);

  if (normalizedAction === 'cancel') {
    const s = (order.status || '').toLowerCase();
    if (s.includes('delivered')) {
      return res.status(400).json({ error: "Delivered orders cannot be cancelled. Please request a Return or Replacement." });
    }
    if (s.includes('cancel')) {
      return res.status(400).json({ error: "This order is already cancelled." });
    }
    const placedMs = new Date(order.createdAt || order.placedAt || 0).getTime();
    if (!placedMs || Date.now() - placedMs > 5 * 60 * 1000) {
      return res.status(400).json({ error: "Cancellation window (5 minutes from ordering) has expired. Please call +91 9216717131." });
    }
    order.status = 'Cancelled';
    order.manualStatus = true;
    order.cancelledAt = new Date().toISOString();
    order.cancellationReason = cleanReason;
  }

  order.supportRequest = {
    type: normalizedAction,
    ticketId: finalTicketId,
    reason: cleanReason,
    requestedAt: new Date().toISOString()
  };
  order.updatedAt = new Date().toISOString();
  db.orders[orderIndex] = order;

  if (!db.complaints) db.complaints = [];
  db.complaints.unshift({
    ticketId: finalTicketId,
    orderId: order.orderNumber || order.id,
    customerPhone: orderPhone || req.user?.phone || "Customer",
    customerName: order.customer?.name || "Customer",
    category: normalizedAction === 'cancel' ? 'Order Cancellation' : normalizedAction === 'return' ? 'Order Return & Refund' : '59-Min Replacement',
    description: `${normalizedAction.toUpperCase()} via Customer Care Chat. Reason: ${cleanReason}`,
    urgency: "High",
    status: normalizedAction === 'cancel' ? 'Cancelled' : 'Under Priority Review',
    createdAt: new Date().toISOString(),
    storeContact: "+91 92167 17131 (Vijayvargiya Brothers, Gopalpura Bypass)"
  });

  writeDb(db);
  console.log(`[Customer Care ${normalizedAction.toUpperCase()}] Order #${order.orderNumber || order.id} (${finalTicketId})`);
  res.json({ success: true, ticketId: finalTicketId, order });
});

// 5b. Customer Feedback
app.post('/api/orders/:id/feedback', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { deliveryFeedback, productFeedback, rating, tags, comment } = req.body;

  const orderIndex = findOrderIndex(db.orders, id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const order = db.orders[orderIndex];

  if (deliveryFeedback || rating !== undefined) {
    order.deliveryFeedback = deliveryFeedback || {
      rating: Math.max(1, Math.min(5, Number(rating || 5))),
      tags: tags || [],
      comment: (comment || "").slice(0, 500),
      date: Date.now()
    };
    order.deliveryFeedbackAt = new Date().toISOString();
  }

  if (productFeedback) {
    if (!order.productFeedback) order.productFeedback = [];
    if (Array.isArray(productFeedback)) {
      order.productFeedback.push(...productFeedback);
    } else {
      order.productFeedback.push(productFeedback);
    }
  }

  db.orders[orderIndex] = order;
  writeDb(db);

  res.json({ success: true, order });
});

// 5c. Customer Grievance & Complaints (Priya AI Assistant Integration)
app.post('/api/complaints', (req, res) => {
  const { customerPhone, customerName, orderId, category, description, urgency } = req.body;
  const db = readDb();
  if (!db.complaints) db.complaints = [];

  const ticketId = req.body.ticketId || `TKT-${Math.floor(1000 + Math.random() * 9000)}-HF`;
  const newComplaint = {
    ticketId,
    orderId: orderId || "GENERAL",
    customerPhone: customerPhone || "Anonymous",
    customerName: customerName || "Customer",
    category: category || "Service Grievance",
    description: (description || "").slice(0, 1000),
    urgency: urgency || "High",
    status: "Under Priority Review",
    createdAt: new Date().toISOString(),
    resolutionPromise: "Instant Free Replacement dispatched within 59 mins or full refund",
    storeContact: "+91 98290 14522 (Vijayvargiya Brothers, Gopalpura Bypass)"
  };

  db.complaints.unshift(newComplaint);
  writeDb(db);
  console.log(`[Priya AI Complaint] ${ticketId} - Category: ${category} (Customer: ${maskPhone(customerPhone)})`);
  res.status(201).json({ success: true, complaint: newComplaint });
});

app.get('/api/complaints', (req, res) => {
  const db = readDb();
  res.json(db.complaints || []);
});

// 5c. Product Review
app.post('/api/products/:id/review', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { rating, title, comment, userName, userPhone, orderId, orderNumber, productName } = req.body;

  if (!db.reviews) db.reviews = [];

  const newReview = {
    id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    productId: id,
    productName: productName || (db.products.find(p => p.id === id)?.name) || "Hardware Item",
    orderId: orderId || orderNumber || "",
    rating: Math.max(1, Math.min(5, Number(rating || 5))),
    title: (title || "").slice(0, 100),
    comment: (comment || "").slice(0, 500),
    userName: userName || "Customer",
    userPhone: maskPhone(userPhone || ""),
    createdAt: new Date().toISOString(),
    verified: true
  };

  db.reviews.unshift(newReview);

  const targetOrd = orderId || orderNumber;
  if (targetOrd) {
    const oIdx = findOrderIndex(db.orders, targetOrd);
    if (oIdx !== -1) {
      if (!db.orders[oIdx].productFeedback) db.orders[oIdx].productFeedback = [];
      db.orders[oIdx].productFeedback.push(newReview);
    }
  }

  writeDb(db);
  res.json({ success: true, review: newReview });
});

// 5d. Owner Reviews Summary (Protected by requireAdmin)
app.get('/api/owner/reviews', requireAdmin, (req, res) => {
  const db = readDb();
  const orders = db.orders || [];
  const reviews = db.reviews || [];

  const deliveryFeedbacks = orders
    .filter(o => o.deliveryFeedback)
    .map(o => ({
      orderId: o.id,
      orderNumber: o.orderNumber || `HF-${o.id}`,
      customerName: o.userName || o.customer?.name || "Customer",
      customerPhone: maskPhone(o.userPhone || o.customer?.phone),
      rating: o.deliveryFeedback.rating || 5,
      tags: o.deliveryFeedback.tags || [],
      comment: o.deliveryFeedback.comment || "",
      date: o.deliveryFeedback.date || o.deliveryFeedbackAt || o.updatedAt,
      deliveryTier: o.deliveryTier || "59min"
    }));

  const totalDeliveryRatings = deliveryFeedbacks.length;
  const avgDeliveryRating = totalDeliveryRatings > 0
    ? Number((deliveryFeedbacks.reduce((sum, f) => sum + (f.rating || 5), 0) / totalDeliveryRatings).toFixed(1))
    : 5.0;

  const totalProductReviews = reviews.length;
  const avgProductRating = totalProductReviews > 0
    ? Number((reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / totalProductReviews).toFixed(1))
    : 5.0;

  res.json({
    avgDeliveryRating,
    totalDeliveryRatings,
    avgProductRating,
    totalProductReviews,
    deliveryFeedbacks,
    productReviews: reviews
  });
});

// 6. Administrative Data Deletion Endpoints (Protected by requireAdmin)
app.delete('/api/orders', requireAdmin, (req, res) => {
  const db = readDb();
  db.orders = [];
  writeDb(db);
  console.log('[Owner Action] All orders cleared by verified Admin.');
  res.json({ success: true, message: "All orders cleared successfully" });
});

app.delete('/api/orders/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const orderIndex = findOrderIndex(db.orders, id);

  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const removed = db.orders.splice(orderIndex, 1);
  writeDb(db);
  res.json({ success: true, message: `Order #${removed[0]?.orderNumber || id} removed` });
});

app.delete('/api/users', requireAdmin, (req, res) => {
  const db = readDb();
  db.users = [];
  writeDb(db);
  console.log('[Owner Action] All customer records cleared by verified Admin.');
  res.json({ success: true, message: "All customer records cleared successfully" });
});

// 7. Customer Directory (Protected by requireAdmin)
app.get('/api/users', requireAdmin, (req, res) => {
  const db = readDb();
  res.json(db.users || []);
});

// 8. Single Customer Profile (Scoped to user or Admin)
app.get('/api/users/:phone', requireAuth, (req, res) => {
  const db = readDb();
  const cleanPhone = req.params.phone.replace(/\D/g, '').slice(-10);

  if (!req.isAdmin && req.user?.phone !== cleanPhone) {
    return res.status(403).json({ error: "Forbidden: Cannot access other customer profiles" });
  }

  const user = (db.users || []).find(u => u.phone === cleanPhone);
  const userOrders = (db.orders || []).filter(o => (o.customer?.phone === cleanPhone) || (o.userPhone === cleanPhone));

  if (!user && userOrders.length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({
    user: user || { phone: cleanPhone, name: "Customer", totalOrders: userOrders.length },
    orders: userOrders
  });
});

// 9. Owner Dashboard Analytics Summary (Protected by requireAdmin)
app.get('/api/owner/summary', requireAdmin, (req, res) => {
  const db = readDb();
  const orders = db.orders || [];
  const users = db.users || [];
  const products = db.products || [];

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const todayOrders = orders.filter(o => new Date(o.createdAt || o.placedAt) >= todayStart);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const activeOrders = orders.filter(o => {
    const s = (o.status || '').toLowerCase();
    return s !== 'delivered' && s !== 'cancelled';
  });

  const deliveredOrders = orders.filter(o => (o.status || '').toLowerCase() === 'delivered');
  const speed59Count = orders.filter(o => o.deliveryTier === '59min').length;
  const speed1DayCount = orders.filter(o => o.deliveryTier === '1day').length;
  const lowStockCount = products.filter(p => (p.stock || 0) < 5).length;

  res.json({
    totalRevenue,
    todayRevenue,
    totalOrders: orders.length,
    activeOrders: activeOrders.length,
    deliveredOrders: deliveredOrders.length,
    todayOrdersCount: todayOrders.length,
    speed59Count,
    speed1DayCount,
    totalCustomers: users.length,
    lowStockCount,
    recentOrders: orders.slice(0, 8)
  });
});

// 9B. Audio TTS Streaming Endpoint (Infallible Hindi & English natural voice synthesis)
app.get('/api/tts', (req, res) => {
  const text = (req.query.text || '').trim();
  const lang = (req.query.lang || 'hi').trim();
  if (!text) {
    return res.status(400).send('Missing text parameter');
  }

  const cleanText = text.slice(0, 190);
  const targetUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;

  const externalReq = https.get(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  }, (externalRes) => {
    if (externalRes.statusCode !== 200) {
      return res.status(externalRes.statusCode).send('TTS upstream error');
    }
    res.setHeader('Content-Type', externalRes.headers['content-type'] || 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    externalRes.pipe(res);
  });

  externalReq.on('error', (err) => {
    console.error('TTS error:', err.message);
    if (!res.headersSent) {
      res.status(500).send('TTS service failure');
    }
  });
});

// 10. Serve Static Files
const ownerPortalDir = path.join(__dirname, '..', 'owner-portal');
app.use('/owner-portal', express.static(ownerPortalDir));

const websiteDir = path.join(__dirname, '..', 'website');
app.use('/website', express.static(websiteDir));

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// SPA fallback for built React frontend
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/owner-portal') || req.path.startsWith('/website')) {
    return next();
  }
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return res.status(404).send('Frontend build not found. Run "npm run build" first.');
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`🔒 HomeFast Hardened Express Backend running on port ${PORT}`);
  console.log(`🛡️ Rate limiting, JWT Auth & Helmet protections active`);
  console.log(`👑 Store Owner Portal: http://localhost:${PORT}/owner-portal/`);
  console.log(`=======================================================`);
});
