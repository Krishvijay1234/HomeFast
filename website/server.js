import express from 'express';
import path from 'path';
import cors from 'cors';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Serve static images from parent public directory
const publicImagesDir = path.join(__dirname, '..', 'public', 'images');
app.use('/images', express.static(publicImagesDir));

// Serve Store Owner Portal
const ownerPortalDir = path.join(__dirname, '..', 'owner-portal');
app.use('/owner-portal', express.static(ownerPortalDir));

// Serve website compiled assets from dist
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));

// Fallback to static website directory if dist doesn't have it
app.use(express.static(__dirname));

// Audio TTS Streaming Endpoint for Hindi & English natural voice synthesis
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

// Proxy /api to backend server (port 3001) if running
app.use('/api', async (req, res) => {
  try {
    const targetUrl = `http://localhost:3001/api${req.url}`;
    const headers = { 'Content-Type': 'application/json' };
    if (req.headers.authorization) {
      headers['authorization'] = req.headers.authorization;
    }
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    if (req.url === '/products') {
      res.json([]);
    } else {
      res.status(503).json({
        success: false,
        error: 'Backend API service is currently unavailable. Please check that server is running.'
      });
    }
  }
});

// Fallback to dist/index.html for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`⚡ HomeFast Responsive Website is running!`);
  console.log(`🌐 Local Device Access:    http://localhost:${PORT}/`);
  console.log(`📱 Any Network Device:     http://0.0.0.0:${PORT}/`);
  console.log(`👑 Store Owner Portal:     http://localhost:3001/owner-portal/`);
  console.log(`=======================================================`);
});
