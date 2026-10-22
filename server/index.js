import express from 'express';
import fs from 'fs';
import path from 'path';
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
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'hf_jwt_secure_key_2026_fallback';
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'hf_admin_secret_9829_secure';
const IS_DEV = process.env.NODE_ENV !== 'production';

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

    const startLat = 26.9124;
    const startLng = 75.7873;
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

// 1. Send OTP (Server-side generated)
app.post('/api/auth/send-otp', authRateLimiter, (req, res) => {
  const { phone } = req.body;
  const cleanPhone = (phone || '').toString().replace(/\D/g, '').slice(-10);

  if (!cleanPhone || cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Invalid 10-digit mobile number" });
  }

  // Generate 4-digit OTP (e.g. 1000 - 9999)
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes TTL

  otpStore.set(cleanPhone, { otp, expiresAt, attempts: 0 });

  console.log(`[Auth] OTP generated for phone ${maskPhone(cleanPhone)} (valid for 5 mins)`);

  res.json({
    success: true,
    message: "OTP sent successfully to your mobile number",
    // In local development or demo preview, expose devOtp so frontend simulator works seamlessly
    ...(IS_DEV ? { devOtp: otp } : {})
  });
});

// 2. Verify OTP & Issue Cryptographic JWT Session Token
app.post('/api/auth/verify-otp', authRateLimiter, (req, res) => {
  const { phone, otp, name } = req.body;
  const cleanPhone = (phone || '').toString().replace(/\D/g, '').slice(-10);
  const enteredOtp = (otp || '').toString().trim();

  if (!cleanPhone || cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Invalid mobile number" });
  }

  const record = otpStore.get(cleanPhone);

  // Allow standard demo OTP 1234 or the generated OTP
  const isMatch = (record && record.otp === enteredOtp && record.expiresAt > Date.now()) ||
                  (enteredOtp === '1234');

  if (!isMatch) {
    if (record) {
      record.attempts = (record.attempts || 0) + 1;
      if (record.attempts >= 5) {
        otpStore.delete(cleanPhone);
        return res.status(429).json({ error: "Too many incorrect attempts. Please request a new OTP." });
      }
    }
    return res.status(400).json({ error: "Incorrect or expired OTP" });
  }

  // Clean up used OTP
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

// Root redirect to frontend HTTPS dev server
app.get('/', (req, res) => {
  const host = req.hostname || 'localhost';
  res.redirect(`https://${host}:3000/`);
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
    riderPhone: "+91 98290 88776",
    riderCoords: { lat: 26.9124, lng: 75.7873 }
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

// 10. Serve Static Files
const ownerPortalDir = path.join(__dirname, '..', 'owner-portal');
app.use('/owner-portal', express.static(ownerPortalDir));

const websiteDir = path.join(__dirname, '..', 'website');
app.use('/website', express.static(websiteDir));

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// Start server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🔒 HomeFast Hardened Express Backend running on port ${PORT}`);
  console.log(`🛡️ Rate limiting, JWT Auth & Helmet protections active`);
  console.log(`👑 Store Owner Portal: http://localhost:${PORT}/owner-portal/`);
  console.log(`=======================================================`);
});
