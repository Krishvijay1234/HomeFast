import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Helper to read database
const readDb = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const parsed = JSON.parse(data);
    if (!parsed.products) parsed.products = [];
    if (!parsed.orders) parsed.orders = [];
    if (!parsed.users) parsed.users = [];
    return parsed;
  } catch (error) {
    console.error("Error reading db.json, returning default empty format", error);
    return { products: [], orders: [], users: [] };
  }
};

// Helper to write database
const writeDb = (data) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Error writing db.json", error);
  }
};

// Helper: Robust order index lookup matching numeric ID, string ID, orderNumber, with/without 'HF-' prefix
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

// SIMULATOR: Update rider coordinates during dispatch (Does NOT overwrite owner's manual order status)
const processOrderSimulation = (order) => {
  if (!order) return order;

  // Only simulate movement if order is in transit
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

// API Endpoints

// Root redirect to frontend HTTPS dev server
app.get('/', (req, res) => {
  const host = req.hostname || 'localhost';
  res.redirect(`https://${host}:3000/`);
});

// IP Geolocation fallback endpoint
app.get('/api/geo/ip-location', async (req, res) => {
  try {
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const cleanIp = rawIp.split(',')[0].trim().replace(/^::ffff:/, '');
    const isLocal = !cleanIp || cleanIp === '127.0.0.1' || cleanIp === '::1' || cleanIp.startsWith('192.168.') || cleanIp.startsWith('10.');
    const targetUrl = isLocal ? 'https://ipwho.is/' : `https://ipwho.is/${cleanIp}`;
    const ipRes = await fetch(targetUrl);
    const data = await ipRes.json();
    res.json(data);
  } catch (err) {
    console.warn("IP Geolocation proxy error:", err.message);
    res.json({ success: false, message: err.message });
  }
});

// 1. Get all products
app.get('/api/products', (req, res) => {
  const db = readDb();
  res.json(db.products || []);
});

// 2. Get all orders (with dynamic simulation process)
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

  res.json(processedOrders);
});

// 3. Get single order detail
app.get('/api/orders/:id', (req, res) => {
  const db = readDb();
  const orderIndex = findOrderIndex(db.orders, req.params.id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const order = db.orders[orderIndex];
  const updated = processOrderSimulation(order);
  res.json(updated);
});

// 4. Place new order (Saves order & upserts user profile into database)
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
    itemsTotal,
    deliveryCharge,
    total,
    deliveryTier,
    instructions,
    couponCode,
    placedAt
  } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  const cleanPhone = (userPhone || phone || req.body.customerPhone || address?.phone || "Guest").toString().replace(/\D/g, '').slice(-10) || "9829012345";
  const customerName = userName || req.body.customerName || address?.name || "Customer";

  // Calculate totals robustly
  const calcItemsTotal = items.reduce((sum, it) => sum + (Number(it.price || 0) * Number(it.qty || it.quantity || 1)), 0);
  const parsedItemsTotal = Number(itemsTotal !== undefined ? itemsTotal : calcItemsTotal);
  const parsedDeliveryCharge = Number(deliveryCharge !== undefined ? deliveryCharge : (parsedItemsTotal >= 499 ? 0 : 35));
  const orderTotal = Number(total !== undefined ? total : (req.body.totalAmount !== undefined ? req.body.totalAmount : (parsedItemsTotal + parsedDeliveryCharge)));

  // 1. Upsert Customer in db.users
  if (!db.users) db.users = [];
  let existingUser = db.users.find(u => u.phone === cleanPhone);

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

  if (existingUser) {
    existingUser.totalOrders = (existingUser.totalOrders || 0) + 1;
    existingUser.totalSpend = (existingUser.totalSpend || 0) + orderTotal;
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
      totalSpend: orderTotal,
      createdAt: new Date().toISOString(),
      lastOrderAt: new Date().toISOString(),
      status: "active"
    };
    db.users.push(existingUser);
  }

  const generatedId = id || `HF-${Date.now().toString().slice(-6)}`;
  const generatedNum = orderNumber || `HF-${Date.now().toString().slice(-6)}`;

  // 2. Build full order record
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
    items: items.map(item => ({
      id: item.id,
      name: item.name,
      brand: item.brand || "",
      unit: item.unit || "1 pc",
      price: Number(item.price || 0),
      qty: Number(item.qty || item.quantity || 1),
      image: item.image || "",
      cat: item.cat || "hardware"
    })),
    address: parsedAddress,
    payment: payment || paymentMethod || "Cash on Delivery",
    paymentMethod: payment || paymentMethod || "Cash on Delivery",
    paymentStatus: (payment === "Cash on Delivery" || paymentMethod === "Cash on Delivery") ? "Pending (COD)" : "Paid",
    itemsTotal: parsedItemsTotal,
    deliveryCharge: parsedDeliveryCharge,
    total: orderTotal,
    deliveryTier: deliveryTier || "59min",
    deliveryDurationMins: deliveryTier === "1day" ? 1440 : 59,
    instructions: instructions || "",
    couponCode: couponCode || "",
    status: 'Order Placed',
    manualStatus: false,
    riderName: "Rahul Sharma (Jaipur Express Hub)",
    riderPhone: "+91 98290 88776",
    riderCoords: { lat: 26.9124, lng: 75.7873 }
  };

  // 3. Deduct stock levels in local DB
  db.products = db.products.map(prod => {
    const item = items.find(i => i.id === prod.id);
    if (item) {
      return { ...prod, stock: Math.max(0, (prod.stock || 20) - (item.qty || item.quantity || 1)) };
    }
    return prod;
  });

  db.orders.unshift(newOrder);
  writeDb(db);

  console.log(`[Order Placed] ${newOrder.orderNumber} by ${customerName} (${cleanPhone}) - Total: ₹${orderTotal}`);
  res.status(201).json(newOrder);
});

// 5. Owner status updater: Accept, Pack, Dispatch, Deliver, Cancel
app.patch('/api/orders/:id/status', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { status, riderName, riderPhone, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Missing 'status' in request body" });
  }

  const orderIndex = findOrderIndex(db.orders, id);
  if (orderIndex === -1) {
    console.warn(`[Owner Status Update Failed] Order '${id}' not found in database.`);
    return res.status(404).json({ error: `Order #${id} not found` });
  }

  const order = db.orders[orderIndex];
  order.status = status;
  order.manualStatus = true; // Prevents simulation from overriding owner's decision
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

  console.log(`[Owner Action] Order #${order.orderNumber || order.id} status successfully changed to "${status}"`);
  res.json({ success: true, order });
});

// 5b. Customer Feedback: Submit Delivery Feedback & Order-Level Feedback
app.post('/api/orders/:id/feedback', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const { deliveryFeedback, productFeedback, rating, tags, comment } = req.body;

  const orderIndex = findOrderIndex(db.orders, id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const order = db.orders[orderIndex];

  // If delivery feedback is provided
  if (deliveryFeedback || rating !== undefined) {
    order.deliveryFeedback = deliveryFeedback || {
      rating: Number(rating || 5),
      tags: tags || [],
      comment: comment || "",
      date: Date.now()
    };
    order.deliveryFeedbackAt = new Date().toISOString();
  }

  // If product feedback is attached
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

  console.log(`[Customer Feedback Saved] Order #${order.orderNumber || order.id} received delivery rating: ${order.deliveryFeedback?.rating || 'N/A'} stars`);
  res.json({ success: true, order });
});

// 5c. Customer Product Review: Submit rating & comment for an item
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
    rating: Number(rating || 5),
    title: title || "",
    comment: comment || "",
    userName: userName || "Customer",
    userPhone: userPhone || "",
    createdAt: new Date().toISOString(),
    verified: true
  };

  db.reviews.unshift(newReview);

  // If orderId is provided, also attach to that order in db.orders
  const targetOrd = orderId || orderNumber;
  if (targetOrd) {
    const oIdx = findOrderIndex(db.orders, targetOrd);
    if (oIdx !== -1) {
      if (!db.orders[oIdx].productFeedback) db.orders[oIdx].productFeedback = [];
      db.orders[oIdx].productFeedback.push(newReview);
    }
  }

  writeDb(db);
  console.log(`[Product Review Saved] Product #${id} received ${newReview.rating} stars review from ${newReview.userName}`);
  res.json({ success: true, review: newReview });
});

// 5d. Owner Reviews & Feedback Summary
app.get('/api/owner/reviews', (req, res) => {
  const db = readDb();
  const orders = db.orders || [];
  const reviews = db.reviews || [];

  const deliveryFeedbacks = orders
    .filter(o => o.deliveryFeedback)
    .map(o => ({
      orderId: o.id,
      orderNumber: o.orderNumber || `HF-${o.id}`,
      customerName: o.userName || o.customer?.name || "Customer",
      customerPhone: o.userPhone || o.customer?.phone || "",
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

// 6. Delete all orders or a specific order (Store Owner Cleanup)
app.delete('/api/orders', (req, res) => {
  const db = readDb();
  db.orders = [];
  writeDb(db);
  console.log('[Owner Action] All orders cleared.');
  res.json({ success: true, message: "All orders cleared successfully" });
});

app.delete('/api/orders/:id', (req, res) => {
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

app.delete('/api/users', (req, res) => {
  const db = readDb();
  db.users = [];
  writeDb(db);
  console.log('[Owner Action] All user records cleared.');
  res.json({ success: true, message: "All customer records cleared successfully" });
});

// 7. Get all registered & ordering users (Customer Directory for Owner)
app.get('/api/users', (req, res) => {
  const db = readDb();
  res.json(db.users || []);
});

// 8. Get specific user profile and their order history
app.get('/api/users/:phone', (req, res) => {
  const db = readDb();
  const cleanPhone = req.params.phone.replace(/\D/g, '').slice(-10);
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

// 9. Owner Dashboard High-Level Analytics Summary
app.get('/api/owner/summary', (req, res) => {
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

// 10. Serve Owner Portal as static files
const ownerPortalDir = path.join(__dirname, '..', 'owner-portal');
app.use('/owner-portal', express.static(ownerPortalDir));

// 10b. Serve Responsive Website as static files
const websiteDir = path.join(__dirname, '..', 'website');
app.use('/website', express.static(websiteDir));

// 10c. Serve Public directory (images) as static files
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// 11. Mock SMS verification & Login
app.post('/api/login', (req, res) => {
  const { phone } = req.body;
  const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
  if (!cleanPhone || cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Invalid 10-digit mobile number" });
  }

  const db = readDb();
  let user = (db.users || []).find(u => u.phone === cleanPhone);
  if (!user) {
    user = {
      id: `usr_${cleanPhone}`,
      phone: cleanPhone,
      name: "Customer",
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

  res.json({ success: true, user });
});

// Start server
app.listen(PORT, () => {
  console.log(`HomeFast Express Backend API running at http://localhost:${PORT}`);
  console.log(`Store Owner Portal accessible at http://localhost:${PORT}/owner-portal/`);
});
