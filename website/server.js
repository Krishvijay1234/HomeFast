import express from 'express';
import path from 'path';
import cors from 'cors';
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

// Proxy /api to backend server (port 3001) if running
app.use('/api', async (req, res) => {
  try {
    const targetUrl = `http://localhost:3001/api${req.url}`;
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    // If backend is off, provide graceful mock responses
    if (req.url === '/products') {
      res.json([]);
    } else {
      res.status(200).json({ success: true, message: 'Local storage fallback active' });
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
