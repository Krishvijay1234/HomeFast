/**
 * HomeFast Store Owner Portal — Real-Time Operations Controller
 */

// Application State
const state = {
  orders: [],
  users: [],
  products: [],
  summary: {
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    activeOrders: 0,
    deliveredOrders: 0,
    speed59Count: 0,
    speed1DayCount: 0,
    totalCustomers: 0,
    lowStockCount: 0,
  },
  reviewsData: {
    avgDeliveryRating: 5.0,
    totalDeliveryRatings: 0,
    avgProductRating: 5.0,
    totalProductReviews: 0,
    deliveryFeedbacks: [],
    productReviews: [],
  },
  activeTab: 'orders',
  activeStatusFilter: 'all',
  activeFeedbackType: 'all',
  orderSearchQuery: '',
  customerSearchQuery: '',
  inventorySearchQuery: '',
  soundEnabled: true,
  lastKnownOrderCount: 0,
  hasInitialized: false,
  selectedOrder: null,
};

// Admin Authentication Helper
function getAdminToken() {
  let token = localStorage.getItem('homefast_admin_token');
  if (!token) {
    token = 'hf_admin_secret_9829_secure';
    try { localStorage.setItem('homefast_admin_token', token); } catch (_) {}
  }
  return token;
}

function adminFetch(url, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...(options.headers || {}),
    'x-admin-token': token,
  };
  return fetch(url, { ...options, headers });
}

// Web Audio API Chime Generator (No external MP3 file dependency needed)
function playOrderChime() {
  if (!state.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    // Pleasant two-tone quick-commerce notification chime (880Hz -> 1174Hz)
    const now = ctx.currentTime;

    // Note 1 (A5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Note 2 (D6)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1174.66, now + 0.12);
    gain2.gain.setValueAtTime(0.4, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.6);
  } catch (e) {
    console.warn('Audio chime error:', e);
  }
}

// Format Currency
function formatCurrency(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

// Format Elapsed Time
function formatElapsedTime(timestamp) {
  if (!timestamp) return 'Just now';
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now (⚡ Live)';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Initialize Portal on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  startLiveClock();
  fetchInitialData();
  // Poll every 3 seconds for new live orders
  setInterval(fetchLiveOrders, 3000);
});

// Setup UI Listeners
function setupEventListeners() {
  // Navigation Tabs
  document.querySelectorAll('.view-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.view-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      const tabName = tab.dataset.tab;
      state.activeTab = tabName;
      const targetPane = document.getElementById(`pane${capitalize(tabName)}`);
      if (targetPane) targetPane.classList.add('active');

      if (tabName === 'customers') renderCustomers();
      if (tabName === 'analytics') renderAnalytics();
      if (tabName === 'inventory') renderInventory();
      if (tabName === 'feedback') renderFeedback();
    });
  });

  // Feedback Type Filter Pills
  document.querySelectorAll('#feedbackTypeFilters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#feedbackTypeFilters .filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.activeFeedbackType = pill.dataset.fbType || 'all';
      renderFeedback();
    });
  });

  // Order Status Filter Pills
  document.querySelectorAll('#statusFilters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#statusFilters .filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.activeStatusFilter = pill.dataset.status;
      renderOrders();
    });
  });

  // Order Search
  const orderSearchInput = document.getElementById('orderSearchInput');
  const btnClearOrderSearch = document.getElementById('btnClearOrderSearch');
  if (orderSearchInput) {
    orderSearchInput.addEventListener('input', (e) => {
      state.orderSearchQuery = e.target.value.trim().toLowerCase();
      if (btnClearOrderSearch) {
        btnClearOrderSearch.style.display = state.orderSearchQuery ? 'block' : 'none';
      }
      renderOrders();
    });
  }

  if (btnClearOrderSearch) {
    btnClearOrderSearch.addEventListener('click', () => {
      if (orderSearchInput) orderSearchInput.value = '';
      state.orderSearchQuery = '';
      btnClearOrderSearch.style.display = 'none';
      renderOrders();
    });
  }

  // Customer Search
  const customerSearchInput = document.getElementById('customerSearchInput');
  if (customerSearchInput) {
    customerSearchInput.addEventListener('input', (e) => {
      state.customerSearchQuery = e.target.value.trim().toLowerCase();
      renderCustomers();
    });
  }

  // Inventory Search
  const inventorySearchInput = document.getElementById('inventorySearchInput');
  if (inventorySearchInput) {
    inventorySearchInput.addEventListener('input', (e) => {
      state.inventorySearchQuery = e.target.value.trim().toLowerCase();
      renderInventory();
    });
  }

  // Sound Toggle
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      const icon = document.getElementById('soundIcon');
      const label = document.getElementById('soundLabel');
      if (state.soundEnabled) {
        if (icon) icon.textContent = '🔔';
        if (label) label.textContent = 'Sound ON';
        soundToggleBtn.classList.remove('muted');
        playOrderChime();
      } else {
        if (icon) icon.textContent = '🔕';
        if (label) label.textContent = 'Muted';
        soundToggleBtn.classList.add('muted');
      }
    });
  }

  // Manual Refresh Button
  const btnRefresh = document.getElementById('btnRefresh');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => {
      fetchInitialData();
    });
  }

  // Clear Orders Button (Reset to clean state)
  const btnClearOrders = document.getElementById('btnClearOrders');
  if (btnClearOrders) {
    btnClearOrders.addEventListener('click', async () => {
      if (confirm('Clear all orders from database to reset to a clean state? (New orders will appear when customers place them)')) {
        try {
          await adminFetch('/api/orders', { method: 'DELETE' });
          await adminFetch('/api/users', { method: 'DELETE' });
          await fetchInitialData();
        } catch (err) {
          console.error('Failed to clear orders:', err);
        }
      }
    });
  }

  // Modal Close & Background Scroll Restore
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const orderModal = document.getElementById('orderModal');
  
  function closeOrderModal() {
    if (orderModal) orderModal.style.display = 'none';
    state.selectedOrder = null;
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  if (modalCloseBtn && orderModal) {
    modalCloseBtn.addEventListener('click', closeOrderModal);
    orderModal.addEventListener('click', (e) => {
      if (e.target === orderModal) {
        closeOrderModal();
      }
    });

    // Prevent mouse wheel and touch dragging from leaking to background dashboard
    orderModal.addEventListener('wheel', (e) => {
      if (e.target === orderModal) {
        e.preventDefault();
      }
    }, { passive: false });

    orderModal.addEventListener('touchmove', (e) => {
      if (e.target === orderModal) {
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && orderModal.style.display !== 'none') {
        closeOrderModal();
      }
    });
  }

  // Status Action Buttons in Modal
  document.querySelectorAll('.status-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const newStatus = btn.dataset.status;
      if (state.selectedOrder && newStatus) {
        const orderId = state.selectedOrder.id || state.selectedOrder.orderNumber;
        updateOrderStatus(orderId, newStatus);
      }
    });
  });

  // Thermal Print Button
  const modalPrintBtn = document.getElementById('modalPrintBtn');
  if (modalPrintBtn) {
    modalPrintBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Toast Close
  const toastCloseBtn = document.getElementById('toastCloseBtn');
  const liveOrderToast = document.getElementById('liveOrderToast');
  if (toastCloseBtn && liveOrderToast) {
    toastCloseBtn.addEventListener('click', () => {
      liveOrderToast.style.display = 'none';
    });
  }

  // Toast View Order
  const toastViewBtn = document.getElementById('toastViewBtn');
  if (toastViewBtn && liveOrderToast) {
    toastViewBtn.addEventListener('click', () => {
      liveOrderToast.style.display = 'none';
      if (state.orders.length > 0) {
        openOrderDetailModal(state.orders[0]);
      }
    });
  }
}

// Live Clock
function startLiveClock() {
  const clockEl = document.getElementById('liveClock');
  if (!clockEl) return;
  const update = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('en-IN', { hour12: true });
  };
  update();
  setInterval(update, 1000);
}

// Fetch Initial Data
async function fetchInitialData() {
  try {
    const [ordersRes, usersRes, summaryRes, productsRes, reviewsRes] = await Promise.all([
      adminFetch('/api/orders').then((r) => r.json()).catch(() => []),
      adminFetch('/api/users').then((r) => r.json()).catch(() => []),
      adminFetch('/api/owner/summary').then((r) => r.json()).catch(() => null),
      adminFetch('/api/products').then((r) => r.json()).catch(() => []),
      adminFetch('/api/owner/reviews').then((r) => r.json()).catch(() => null),
    ]);

    state.orders = ordersRes || [];
    state.users = usersRes || [];
    state.summary = summaryRes || state.summary;
    state.products = productsRes || [];
    if (reviewsRes) state.reviewsData = reviewsRes;

    state.lastKnownOrderCount = state.orders.length;
    state.hasInitialized = true;

    updateFeedbackBadge();
    renderKPIs();
    renderOrders();
    renderCustomers();
    renderAnalytics();
    renderInventory();
    if (state.activeTab === 'feedback') renderFeedback();
  } catch (err) {
    console.error('Failed to load owner data:', err);
  }
}

// Poll Live Orders (every 3 seconds)
async function fetchLiveOrders() {
  try {
    const [ordersRes, summaryRes, reviewsRes] = await Promise.all([
      adminFetch('/api/orders').then((r) => r.json()).catch(() => null),
      adminFetch('/api/owner/summary').then((r) => r.json()).catch(() => null),
      adminFetch('/api/owner/reviews').then((r) => r.json()).catch(() => null),
    ]);

    const newOrders = ordersRes || [];
    if (summaryRes) state.summary = summaryRes;
    if (reviewsRes) {
      state.reviewsData = reviewsRes;
      updateFeedbackBadge();
      if (state.activeTab === 'feedback') renderFeedback();
    }

    // Detect if a brand new customer order arrived
    if (state.hasInitialized && newOrders.length > state.lastKnownOrderCount) {
      const latestOrder = newOrders[0];
      playOrderChime();
      showOrderToast(latestOrder);
    }

    // Fingerprint orders to only re-render dashboard DOM if orders data actually changed
    const ordersFingerprint = newOrders.map((o) => `${o.id || o.orderNumber}_${o.status}_${o.updatedAt || ''}_${o.deliveryFeedback?.rating || ''}`).join('|');
    const ordersChanged = !state.hasInitialized || state.lastOrdersFingerprint !== ordersFingerprint;
    state.lastOrdersFingerprint = ordersFingerprint;

    state.orders = newOrders;
    state.lastKnownOrderCount = newOrders.length;

    renderKPIs();
    if (ordersChanged) {
      renderOrders();
    }

    // If customer tab is active, update users list in background
    if (state.activeTab === 'customers') {
      adminFetch('/api/users')
        .then((r) => r.json())
        .then((users) => {
          state.users = users || [];
          renderCustomers();
        })
        .catch(() => {});
    }
  } catch (err) {
    console.warn('Live sync poll warning:', err);
  }
}

function updateFeedbackBadge() {
  const badge = document.getElementById('badgeFeedbackCount');
  if (badge && state.reviewsData) {
    const total = (state.reviewsData.totalDeliveryRatings || 0) + (state.reviewsData.totalProductReviews || 0);
    badge.textContent = total;
  }
}

// Show Toast Notification for New Incoming Order
function showOrderToast(order) {
  const toast = document.getElementById('liveOrderToast');
  const title = document.getElementById('toastTitle');
  const desc = document.getElementById('toastDesc');
  if (!toast || !order) return;

  const custName = order.userName || order.customer?.name || 'Customer';
  const orderNum = order.orderNumber || order.id;
  const total = formatCurrency(order.total || order.pricing?.total);

  if (title) title.textContent = `⚡ New Order #${orderNum}!`;
  if (desc) desc.textContent = `${custName} • ${total} • ${order.deliveryTier === '59min' ? '59-Min Quick' : '1-Day Store'}`;

  toast.style.display = 'flex';

  // Auto-hide toast after 8 seconds
  setTimeout(() => {
    if (toast) toast.style.display = 'none';
  }, 8000);
}

// Render Top KPI Metrics
function renderKPIs() {
  const { totalRevenue, todayRevenue, totalOrders, activeOrders, speed59Count, speed1DayCount, totalCustomers, todayOrdersCount } = state.summary;

  const kpiTodayRevenue = document.getElementById('kpiTodayRevenue');
  const kpiTodayCount = document.getElementById('kpiTodayCount');
  const kpiActiveOrders = document.getElementById('kpiActiveOrders');
  const kpiTotalOrders = document.getElementById('kpiTotalOrders');
  const kpi59Count = document.getElementById('kpi59Count');
  const kpi1DayCount = document.getElementById('kpi1DayCount');
  const kpiTotalCustomers = document.getElementById('kpiTotalCustomers');
  const kpiTotalSpend = document.getElementById('kpiTotalSpend');
  const badgeActiveCount = document.getElementById('badgeActiveCount');
  const badgeCustomersCount = document.getElementById('badgeCustomersCount');

  if (kpiTodayRevenue) kpiTodayRevenue.textContent = formatCurrency(todayRevenue);
  if (kpiTodayCount) kpiTodayCount.textContent = `${todayOrdersCount || 0} customer orders received today`;
  if (kpiActiveOrders) kpiActiveOrders.textContent = activeOrders || 0;
  if (kpiTotalOrders) kpiTotalOrders.textContent = `Total all-time orders: ${totalOrders || 0}`;
  if (kpi59Count) kpi59Count.textContent = speed59Count || 0;
  if (kpi1DayCount) kpi1DayCount.textContent = speed1DayCount || 0;
  if (kpiTotalCustomers) kpiTotalCustomers.textContent = totalCustomers || state.users.length || 0;
  if (kpiTotalSpend) kpiTotalSpend.textContent = `All-Time Revenue: ${formatCurrency(totalRevenue)}`;
  if (badgeActiveCount) badgeActiveCount.textContent = activeOrders || 0;
  if (badgeCustomersCount) badgeCustomersCount.textContent = totalCustomers || state.users.length || 0;
}

// Render Live Orders Grid
function renderOrders() {
  const container = document.getElementById('ordersContainer');
  if (!container) return;

  // Filter orders by status
  let filtered = state.orders;

  // Count breakdowns for filter pills
  updateFilterCounts();

  if (state.activeStatusFilter !== 'all') {
    filtered = filtered.filter((o) => {
      const s = (o.status || '').toLowerCase();
      if (state.activeStatusFilter === 'placed') return s.includes('placed');
      if (state.activeStatusFilter === 'accepted') return s.includes('accepted') || s.includes('packing');
      if (state.activeStatusFilter === 'dispatched') return s.includes('dispatched') || s.includes('out for delivery');
      if (state.activeStatusFilter === 'delivered') return s.includes('delivered');
      if (state.activeStatusFilter === 'cancelled') return s.includes('cancelled');
      return true;
    });
  }

  // Filter by search query
  if (state.orderSearchQuery) {
    const q = state.orderSearchQuery;
    filtered = filtered.filter((o) => {
      const orderNum = (o.orderNumber || o.id || '').toLowerCase();
      const name = (o.userName || o.customer?.name || '').toLowerCase();
      const phone = (o.userPhone || o.customer?.phone || '').toLowerCase();
      const area = (o.address?.area || o.address?.full || '').toLowerCase();
      return orderNum.includes(q) || name.includes(q) || phone.includes(q) || area.includes(q);
    });
  }

  if (state.orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 56px 20px; text-align: center;">
        <div style="font-size: 52px; margin-bottom: 14px; animation: pulse 2s infinite;">⚡</div>
        <div style="font-weight: 800; font-size: 19px; margin-bottom: 6px; color: var(--brand-charcoal);">Live Orders Stream Active</div>
        <div style="font-size: 13.5px; color: #64748B; max-width: 440px; margin: 0 auto 20px; line-height: 1.55;">
          No previous orders. Whenever any user places an order from the app, all customer details, live GPS, items &amp; payment will appear here instantly!
        </div>
        <div style="display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; color: #0C831F; background: #DCFCE7; padding: 7px 18px; border-radius: 999px; border: 1px solid #BBF7D0;">
          <span style="width: 8px; height: 8px; border-radius: 50%; background: #0C831F; display: inline-block; box-shadow: 0 0 6px #0C831F;"></span>
          Auto-Sync Listening Every 3 Seconds
        </div>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div style="font-size: 36px; margin-bottom: 8px;">🔍</div>
        <div style="font-weight: 800; font-size: 16px; margin-bottom: 4px;">No Orders Matching Filter</div>
        <div style="font-size: 12.5px; color: #64748B;">No orders match the selected status or search query.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((order) => createOrderCardHTML(order)).join('');

  // Attach card event listeners
  container.querySelectorAll('.btn-view').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const orderId = e.currentTarget.dataset.id;
      const order = state.orders.find((o) => 
        String(o.id) === String(orderId) || 
        String(o.orderNumber) === String(orderId) ||
        String(o.id).replace(/^hf-?/i, '') === String(orderId).replace(/^hf-?/i, '')
      );
      if (order) openOrderDetailModal(order);
    });
  });

  container.querySelectorAll('.btn-advance').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const orderId = e.currentTarget.dataset.id;
      const nextStatus = e.currentTarget.dataset.nextStatus;
      if (orderId && nextStatus) {
        updateOrderStatus(orderId, nextStatus);
      }
    });
  });

  // Clicking anywhere on card opens modal
  container.querySelectorAll('.order-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target.closest('button')) return;
      const orderId = card.dataset.id;
      const order = state.orders.find((o) => 
        String(o.id) === String(orderId) || 
        String(o.orderNumber) === String(orderId) ||
        String(o.id).replace(/^hf-?/i, '') === String(orderId).replace(/^hf-?/i, '')
      );
      if (order) openOrderDetailModal(order);
    });
  });
}

// Update Filter Pill Numbers
function updateFilterCounts() {
  const all = state.orders.length;
  let placed = 0;
  let accepted = 0;
  let dispatched = 0;
  let delivered = 0;
  let cancelled = 0;

  state.orders.forEach((o) => {
    const s = (o.status || '').toLowerCase();
    if (s.includes('placed')) placed++;
    else if (s.includes('accepted') || s.includes('packing')) accepted++;
    else if (s.includes('dispatched') || s.includes('out for delivery')) dispatched++;
    else if (s.includes('delivered')) delivered++;
    else if (s.includes('cancelled')) cancelled++;
  });

  safeSetText('countFilterAll', all);
  safeSetText('countFilterPlaced', placed);
  safeSetText('countFilterAccepted', accepted);
  safeSetText('countFilterDispatched', dispatched);
  safeSetText('countFilterDelivered', delivered);
  safeSetText('countFilterCancelled', cancelled);
}

function safeSetText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// Generate Card HTML for an Order
function createOrderCardHTML(order) {
  const currentStatus = order.status || 'Order Placed';
  const statusLower = currentStatus.toLowerCase();
  let statusClass = 'placed';
  let nextActionText = '✓ Accept Order';
  let nextActionStatus = 'Order Accepted';

  if (statusLower.includes('placed')) {
    statusClass = 'placed';
    nextActionText = '✓ Accept Order';
    nextActionStatus = 'Order Accepted';
  } else if (statusLower === 'order accepted' || statusLower === 'accepted') {
    statusClass = 'accepted';
    nextActionText = '📦 Pack Order';
    nextActionStatus = 'Packing & Quality Check';
  } else if (statusLower.includes('pack')) {
    statusClass = 'accepted';
    nextActionText = '🚚 Dispatch';
    nextActionStatus = 'Out for Delivery';
  } else if (statusLower.includes('dispatch') || statusLower.includes('out for delivery')) {
    statusClass = 'dispatched';
    nextActionText = '✅ Mark Delivered';
    nextActionStatus = 'Delivered';
  } else if (statusLower.includes('delivered')) {
    statusClass = 'delivered';
    nextActionText = '';
  } else if (statusLower.includes('cancelled')) {
    statusClass = 'cancelled';
    nextActionText = '↩ Re-open';
    nextActionStatus = 'Order Placed';
  }

  const custName = order.userName || order.customer?.name || 'Customer';
  const custPhone = order.userPhone || order.customer?.phone || '9829012345';
  const orderNum = order.orderNumber || order.id;
  const is59Min = order.deliveryTier === '59min';
  const items = order.items || [];
  const totalAmount = formatCurrency(order.total || order.pricing?.total);
  const timeElapsed = formatElapsedTime(order.createdAt || order.placedAt);

  const flat = order.address?.flat || '';
  const area = order.address?.area || 'Vaishali Nagar, Jaipur';
  const pincode = order.address?.pincode || '302021';
  const addressPreview = flat ? `${flat}, ${area} - ${pincode}` : `${area} - ${pincode}`;

  const cleanPhoneDigits = custPhone.replace(/\D/g, '').slice(-10);

  return `
    <div class="order-card status-${statusClass}" data-id="${order.id}">
      <div class="order-card-header">
        <div class="order-num-block">
          <div class="order-num-row">
            <span class="order-number">#${orderNum}</span>
            <span class="order-seq-badge">Order #${order.orderSeq || 1}</span>
          </div>
          <span class="order-tier-pill ${is59Min ? 'tier-59min' : 'tier-1day'}">
            ${is59Min ? '⚡ 59-Min Quick' : '🚚 1-Day Heavy'}
          </span>
        </div>

        <div style="text-align: right;">
          <div class="order-status-badge ${statusClass}">
            ${order.status || 'Order Placed'}
          </div>
          <div style="font-size: 11px; color: #94A3B8; margin-top: 4px;">${timeElapsed}</div>
        </div>
      </div>

      ${(statusLower.includes('cancel') || order.supportRequest) ? `
        <div style="margin: 0 0 10px; padding: 8px 10px; border-radius: 8px; font-size: 11.5px; font-weight: 700; background: ${statusLower.includes('cancel') ? '#FEF2F2' : '#EFF6FF'}; color: ${statusLower.includes('cancel') ? '#B91C1C' : '#1E40AF'}; border: 1px solid ${statusLower.includes('cancel') ? '#FECACA' : '#BFDBFE'};">
          ${statusLower.includes('cancel')
            ? `❌ Cancelled by Customer${order.cancellationReason ? `: ${order.cancellationReason}` : ''}${order.supportRequest?.ticketId ? ` (${order.supportRequest.ticketId})` : ''}`
            : `${order.supportRequest.type === 'replace' ? '🔄 59-Min Replacement Requested' : '↩️ Return Requested'}: ${order.supportRequest.reason || ''} (${order.supportRequest.ticketId || ''})`}
        </div>
      ` : ''}

      <!-- Customer Meta -->
      <div class="order-cust-block">
        <div class="cust-meta">
          <div class="cust-avatar-sm">${custName.charAt(0).toUpperCase()}</div>
          <div>
            <div class="cust-name">${custName}</div>
            <div class="cust-phone">+91 ${custPhone}</div>
          </div>
        </div>
        <div class="cust-quick-actions">
          <a href="tel:+91${cleanPhoneDigits}" class="quick-icon-btn" title="Call Customer">📞</a>
          <a href="https://wa.me/91${cleanPhoneDigits}?text=Hello%20${encodeURIComponent(custName)}%2C%20regarding%20your%20HomeFast%20Order%20%23${orderNum}" target="_blank" class="quick-icon-btn whatsapp" title="WhatsApp Customer">💬</a>
        </div>
      </div>

      <!-- Address Box -->
      <div class="order-address-box">
        <div class="address-title-row">
          <span>📍</span>
          <span>${order.address?.type || 'Home'} Delivery Address:</span>
        </div>
        <div>${addressPreview}</div>
        ${order.address?.landmark ? `<div style="font-size: 11px; color: #64748B;">Landmark: ${order.address.landmark}</div>` : ''}
      </div>

      <!-- Items Horizontal Thumbnail Preview -->
      <div class="order-items-preview">
        ${items
          .map(
            (it) => `
          <div class="item-thumb-pill" title="${it.name} (x${it.qty || it.quantity || 1})">
            ${it.image ? `<img src="${it.image}" alt="${it.name}" onerror="this.style.display='none'">` : ''}
            <span>${it.name.split(' ')[0]}</span>
            <span class="item-qty-tag">x${it.qty || it.quantity || 1}</span>
          </div>
        `
          )
          .join('')}
      </div>

      <!-- Customer Delivery & Product Feedback Status on Card -->
      <div class="order-feedback-status-row">
        ${order.deliveryFeedback ? `
          <div class="card-feedback-pill delivery-rated" title="${order.deliveryFeedback.comment ? `Customer: "${order.deliveryFeedback.comment}"` : `Rated ${order.deliveryFeedback.rating} stars`}">
            <span class="fb-icon">🚚</span>
            <span class="fb-stars">${'★'.repeat(Math.round(order.deliveryFeedback.rating || 5))}</span>
            <span class="fb-label">Delivery (${order.deliveryFeedback.rating}.0)</span>
          </div>
        ` : `
          <div class="card-feedback-pill pending" title="Customer has not rated delivery yet">
            <span class="fb-icon">🚚</span>
            <span class="fb-label text-muted">Delivery: Pending</span>
          </div>
        `}

        ${(order.productFeedback && order.productFeedback.length > 0) ? `
          <div class="card-feedback-pill product-rated" title="Product reviewed by customer">
            <span class="fb-icon">📦</span>
            <span class="fb-stars">★</span>
            <span class="fb-label">${order.productFeedback.length} Item(s) Rated</span>
          </div>
        ` : `
          <div class="card-feedback-pill pending" title="No product reviews submitted yet">
            <span class="fb-icon">📦</span>
            <span class="fb-label text-muted">Products: Pending</span>
          </div>
        `}
      </div>

      <!-- Card Footer -->
      <div class="order-card-footer">
        <div class="order-total-block">
          <div class="order-total-amount">${totalAmount}</div>
          <div class="order-pay-mode">${order.payment || order.paymentMethod || 'Cash on Delivery'}</div>
        </div>

        <div class="order-actions-group">
          <button class="card-btn btn-view" data-id="${order.id}">
            <span>Details</span>
          </button>
          ${
            nextActionText
              ? `
            <button class="card-btn btn-advance" data-id="${order.id}" data-next-status="${nextActionStatus}">
              <span>${nextActionText}</span>
            </button>
          `
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

// Render Customers Database Table
function renderCustomers() {
  const tbody = document.getElementById('customersTableBody');
  if (!tbody) return;

  let list = state.users;

  // Search filter
  if (state.customerSearchQuery) {
    const q = state.customerSearchQuery;
    list = list.filter((u) => {
      const name = (u.name || '').toLowerCase();
      const phone = (u.phone || '').toLowerCase();
      const addrs = (u.addresses || []).map((a) => a.full || a.area || '').join(' ').toLowerCase();
      return name.includes(q) || phone.includes(q) || addrs.includes(q);
    });
  }

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-8" style="color: #64748B;">
          No customer records found. As customers place orders, their profiles and addresses appear here automatically.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list
    .map((cust) => {
      const cleanPhone = (cust.phone || '').replace(/\D/g, '').slice(-10);
      const name = cust.name || 'Customer';
      const initial = name.charAt(0).toUpperCase();
      const totalOrders = cust.totalOrders || 1;
      const totalSpend = formatCurrency(cust.totalSpend);
      const primaryAddr = cust.addresses && cust.addresses.length > 0 ? (cust.addresses[0].full || cust.addresses[0].area || 'Jaipur') : 'Jaipur, Rajasthan';
      const lastOrder = cust.lastOrderAt ? new Date(cust.lastOrderAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently';

      return `
      <tr>
        <td>
          <div class="customer-cell">
            <div class="customer-avatar-table">${initial}</div>
            <div>
              <div class="customer-name-table">${name}</div>
              <div class="customer-id-sub">${cust.id || 'usr_' + cleanPhone}</div>
            </div>
          </div>
        </td>
        <td>
          <div style="font-weight: 700; color: #0F172A;">+91 ${cleanPhone}</div>
          <div style="font-size: 11px; color: #16A34A;">✓ Verified Mobile</div>
        </td>
        <td>
          <div style="max-width: 280px; font-size: 12px; line-height: 1.35; color: #334155;">
            ${primaryAddr}
          </div>
        </td>
        <td>
          <div style="font-weight: 800; font-size: 14px;">${totalOrders}</div>
          <div style="font-size: 10.5px; color: #64748B;">completed orders</div>
        </td>
        <td>
          <div style="font-weight: 900; font-size: 14px; color: #0C831F;">${totalSpend}</div>
        </td>
        <td>
          <div style="font-size: 12px; color: #475569;">${lastOrder}</div>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <a href="tel:+91${cleanPhone}" class="quick-icon-btn" title="Call">📞</a>
            <a href="https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(name)}%2C%20greetings%20from%20HomeFast!" target="_blank" class="quick-icon-btn whatsapp" title="WhatsApp">💬</a>
          </div>
        </td>
      </tr>
    `;
    })
    .join('');
}

// Render Sales Analytics
function renderAnalytics() {
  const metricsList = document.getElementById('analyticsMetricsList');
  const speedCard = document.getElementById('speedBreakdownCard');
  if (!metricsList || !speedCard) return;

  const { totalRevenue, todayRevenue, totalOrders, speed59Count, speed1DayCount, deliveredOrders } = state.summary;

  metricsList.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
      <div style="background: #F8FAFC; padding: 14px; border-radius: 10px; border: 1px solid #E2E8F0;">
        <div style="font-size: 11px; font-weight: 800; color: #64748B;">TODAY'S TURNOVER</div>
        <div style="font-size: 22px; font-weight: 900; color: #0C831F; margin-top: 2px;">${formatCurrency(todayRevenue)}</div>
      </div>
      <div style="background: #F8FAFC; padding: 14px; border-radius: 10px; border: 1px solid #E2E8F0;">
        <div style="font-size: 11px; font-weight: 800; color: #64748B;">ALL-TIME VOLUME</div>
        <div style="font-size: 22px; font-weight: 900; color: #1E293B; margin-top: 2px;">${formatCurrency(totalRevenue)}</div>
      </div>
      <div style="background: #F8FAFC; padding: 14px; border-radius: 10px; border: 1px solid #E2E8F0;">
        <div style="font-size: 11px; font-weight: 800; color: #64748B;">TOTAL FULFILLED</div>
        <div style="font-size: 22px; font-weight: 900; color: #2563EB; margin-top: 2px;">${deliveredOrders || 0} Orders</div>
      </div>
      <div style="background: #F8FAFC; padding: 14px; border-radius: 10px; border: 1px solid #E2E8F0;">
        <div style="font-size: 11px; font-weight: 800; color: #64748B;">AVG ORDER VALUE</div>
        <div style="font-size: 22px; font-weight: 900; color: #D97706; margin-top: 2px;">
          ${totalOrders > 0 ? formatCurrency(Math.round(totalRevenue / totalOrders)) : '₹0'}
        </div>
      </div>
    </div>
  `;

  const totalSpeed = (speed59Count || 0) + (speed1DayCount || 0) || 1;
  const pct59 = Math.round(((speed59Count || 0) / totalSpeed) * 100);
  const pct1Day = 100 - pct59;

  speedCard.innerHTML = `
    <div style="margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 800; margin-bottom: 6px;">
        <span style="color: #0C831F;">⚡ 59-Minute Instant Zone: ${pct59}% (${speed59Count || 0})</span>
        <span style="color: #2563EB;">🚚 1-Day Heavy Hub: ${pct1Day}% (${speed1DayCount || 0})</span>
      </div>
      <div style="height: 12px; background: #E2E8F0; border-radius: 6px; overflow: hidden; display: flex;">
        <div style="width: ${pct59}%; background: #0C831F;"></div>
        <div style="width: ${pct1Day}%; background: #2563EB;"></div>
      </div>
    </div>
    <div style="font-size: 12px; color: #64748B; line-height: 1.4;">
      ⚡ <b>59-Minute Zone</b> delivers hardware tools, faucets, adhesives, and sanitary accessories under ₹1,000 via local bike riders.<br/>
      🚚 <b>1-Day Heavy Store</b> fulfills plywood sheets, doors, and bathroom panels via dedicated mini-truck delivery fleet in Jaipur.
    </div>
  `;
}

// Render Inventory Stock Table
function renderInventory() {
  const tbody = document.getElementById('inventoryTableBody');
  if (!tbody) return;

  let list = state.products;
  if (state.inventorySearchQuery) {
    const q = state.inventorySearchQuery;
    list = list.filter((p) => p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q));
  }

  tbody.innerHTML = list
    .map((prod) => {
      const stock = prod.stock !== undefined ? prod.stock : 15;
      const isLow = stock <= 5;
      return `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            ${prod.image ? `<img src="${prod.image}" alt="${prod.name}" style="width: 28px; height: 28px; object-fit: contain; border-radius: 4px;">` : ''}
            <div>
              <div style="font-weight: 700;">${prod.name}</div>
              <div style="font-size: 11px; color: #64748B;">${prod.brand || 'HomeFast'}</div>
            </div>
          </div>
        </td>
        <td><span style="background: #F1F5F9; padding: 2px 7px; border-radius: 4px; font-weight: 700; font-size: 11px;">${prod.category || 'General'}</span></td>
        <td><strong style="color: #0F172A;">${formatCurrency(prod.price)}</strong></td>
        <td>
          <span style="font-weight: 800; font-size: 14px; color: ${isLow ? '#DC2626' : '#0F172A'};">
            ${stock} units
          </span>
        </td>
        <td>
          <span style="font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 4px; background: ${isLow ? '#FEF2F2' : '#F0FDF4'}; color: ${isLow ? '#DC2626' : '#15803D'};">
            ${isLow ? '⚠️ LOW STOCK' : '✓ IN STOCK'}
          </span>
        </td>
      </tr>
    `;
    })
    .join('');
}

// Open Order Detail Modal
function openOrderDetailModal(order) {
  state.selectedOrder = order;
  const modal = document.getElementById('orderModal');
  if (!modal) return;

  const modalBody = modal.querySelector('.modal-body');
  const prevScrollTop = (modal.style.display !== 'none' && modalBody) ? modalBody.scrollTop : 0;

  const is59 = order.deliveryTier === '59min';
  const custName = order.userName || order.customer?.name || 'Customer';
  const custPhone = order.userPhone || order.customer?.phone || '9829012345';
  const cleanPhone = custPhone.replace(/\D/g, '').slice(-10);

  safeSetText('modalOrderTier', is59 ? '⚡ 59-MIN EXPRESS DELIVERY' : '🚚 1-DAY HEAVY FREIGHT');
  safeSetText('modalOrderNumber', `Order #${order.orderNumber || order.id}`);
  safeSetText('modalOrderTime', `Placed on ${new Date(order.createdAt || order.placedAt).toLocaleString('en-IN')}`);

  safeSetText('modalCustAvatar', custName.charAt(0).toUpperCase());
  safeSetText('modalCustName', custName);
  safeSetText('modalCustPhone', `+91 ${cleanPhone}`);

  const callBtn = document.getElementById('modalCallBtn');
  const waBtn = document.getElementById('modalWhatsAppBtn');
  if (callBtn) callBtn.href = `tel:+91${cleanPhone}`;
  if (waBtn) waBtn.href = `https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(custName)}%2C%20regarding%20your%20HomeFast%20Order%20%23${order.orderNumber || order.id}`;

  const addr = order.address || {};
  const addrFull = addr.full || `${addr.flat ? addr.flat + ', ' : ''}${addr.area || 'Vaishali Nagar'}, ${addr.city || 'Jaipur'} - ${addr.pincode || '302021'}`;
  safeSetText('modalAddressFull', addrFull);
  safeSetText('modalAddressPincode', `PIN: ${addr.pincode || '302021'}`);
  safeSetText('modalAddressType', addr.type || 'Home');

  const lat = addr.lat || 26.9069;
  const lng = addr.lng || 75.7412;
  safeSetText('modalGpsCoords', `GPS: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`);

  const gmapsLink = document.getElementById('modalGoogleMapsLink');
  if (gmapsLink) gmapsLink.href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  // Items List
  const itemsList = document.getElementById('modalItemsList');
  const items = order.items || [];
  safeSetText('modalItemsCount', items.length);

  if (itemsList) {
    itemsList.innerHTML = items
      .map(
        (it) => `
      <div class="item-row">
        <div class="item-row-left">
          ${it.image ? `<img src="${it.image}" alt="${it.name}" onerror="this.style.display='none'">` : ''}
          <div>
            <div class="item-row-name">${it.name}</div>
            <div style="font-size: 11px; color: #64748B;">${it.brand || ''} • Qty: <b>${it.qty || it.quantity || 1}</b></div>
          </div>
        </div>
        <div class="item-row-price">${formatCurrency((it.price || 0) * (it.qty || it.quantity || 1))}</div>
      </div>
    `
      )
      .join('');
  }

  // Bill details
  safeSetText('modalBillSubtotal', formatCurrency(order.itemsTotal || order.pricing?.itemsTotal || order.total));
  safeSetText('modalBillDelivery', order.deliveryCharge > 0 ? formatCurrency(order.deliveryCharge) : 'FREE (₹0)');
  safeSetText('modalBillPayMode', order.payment || order.paymentMethod || 'Cash on Delivery');
  safeSetText('modalBillTotal', formatCurrency(order.total || order.pricing?.total));

  // Current Status in Modal Header & Controls
  const currentStatus = order.status || 'Order Placed';
  const statusBadge = document.getElementById('modalOrderStatusBadge');
  const statusIndicator = document.getElementById('modalCurrentStatusIndicator');

  let badgeClass = 'placed';
  let badgeIcon = '🟡';
  const sLower = currentStatus.toLowerCase();
  if (sLower.includes('placed')) { badgeClass = 'placed'; badgeIcon = '🟡'; }
  else if (sLower.includes('accepted')) { badgeClass = 'accepted'; badgeIcon = '🔵'; }
  else if (sLower.includes('pack')) { badgeClass = 'packing'; badgeIcon = '📦'; }
  else if (sLower.includes('dispatch') || sLower.includes('out for delivery')) { badgeClass = 'dispatched'; badgeIcon = '🚚'; }
  else if (sLower.includes('delivered')) { badgeClass = 'delivered'; badgeIcon = '🟢'; }
  else if (sLower.includes('cancel')) { badgeClass = 'cancelled'; badgeIcon = '🔴'; }

  if (statusBadge) {
    statusBadge.className = `modal-status-badge ${badgeClass}`;
    statusBadge.textContent = `${badgeIcon} ${currentStatus}`;
  }
  if (statusIndicator) {
    statusIndicator.textContent = currentStatus;
  }

  // Update active state on status action buttons
  document.querySelectorAll('.status-btn').forEach((btn) => {
    const btnStatus = (btn.dataset.status || '').toLowerCase();
    if (btnStatus === currentStatus.toLowerCase() || 
       (btnStatus.includes('pack') && sLower.includes('pack')) ||
       (btnStatus.includes('accept') && sLower === 'order accepted') ||
       (btnStatus.includes('dispatch') && (sLower.includes('dispatch') || sLower.includes('out for delivery')))) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Populate Customer Delivery & Product Feedback in Modal
  const fbBadge = document.getElementById('modalFeedbackStatusBadge');
  const fbContent = document.getElementById('modalFeedbackContent');

  const hasDeliveryFb = !!order.deliveryFeedback;
  const hasProductFb = !!(order.productFeedback && order.productFeedback.length > 0);

  if (fbBadge) {
    if (hasDeliveryFb && hasProductFb) {
      fbBadge.className = 'feedback-status-badge rated-all';
      fbBadge.textContent = '✓ Delivery & Products Rated';
    } else if (hasDeliveryFb) {
      fbBadge.className = 'feedback-status-badge rated-delivery';
      fbBadge.textContent = '✓ Delivery Rated';
    } else if (hasProductFb) {
      fbBadge.className = 'feedback-status-badge rated-product';
      fbBadge.textContent = '✓ Products Rated';
    } else {
      fbBadge.className = 'feedback-status-badge pending';
      fbBadge.textContent = '⏳ Pending Customer Rating';
    }
  }

  if (fbContent) {
    if (!hasDeliveryFb && !hasProductFb) {
      fbContent.innerHTML = `
        <div class="feedback-empty-state">
          <div style="font-size: 24px; margin-bottom: 4px;">⏳</div>
          <div style="font-weight: 700; color: #475569; font-size: 13px;">No Customer Feedback Yet</div>
          <div style="font-size: 11.5px; color: #94A3B8; margin-top: 2px;">
            The customer has not submitted delivery feedback or product reviews for this order yet. Once submitted in the customer app, it will appear here immediately!
          </div>
        </div>
      `;
    } else {
      let html = '';
      if (hasDeliveryFb) {
        const df = order.deliveryFeedback;
        const ratingStars = '★'.repeat(Math.round(df.rating || 5)) + '☆'.repeat(5 - Math.round(df.rating || 5));
        html += `
          <div class="modal-feedback-block delivery">
            <div class="mf-header">
              <div class="mf-title">
                <span>🚚</span>
                <strong>Delivery Experience Feedback</strong>
              </div>
              <div class="mf-rating-pill">
                <span class="stars-gold">${ratingStars}</span>
                <span class="score">${df.rating}.0 / 5.0</span>
              </div>
            </div>
            ${df.tags && df.tags.length > 0 ? `
              <div class="mf-tags-row">
                ${df.tags.map((t) => `<span class="mf-tag">${t}</span>`).join('')}
              </div>
            ` : ''}
            ${df.comment ? `
              <div class="mf-comment">"${df.comment}"</div>
            ` : '<div class="mf-comment-empty">No written comments provided by customer</div>'}
            <div class="mf-time">Submitted ${df.date ? new Date(df.date).toLocaleString('en-IN') : 'recently'}</div>
          </div>
        `;
      }

      if (hasProductFb) {
        html += `
          <div class="modal-feedback-block product" style="margin-top: 10px;">
            <div class="mf-header">
              <div class="mf-title">
                <span>📦</span>
                <strong>Product Reviews &amp; Quality Feedback (${order.productFeedback.length})</strong>
              </div>
            </div>
            <div class="mf-product-reviews-list">
              ${order.productFeedback.map((pf) => `
                <div class="mf-product-item">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div style="font-weight: 800; font-size: 12.5px; color: #0F172A;">${pf.productName || 'Hardware Product'}</div>
                    <div style="font-size: 12px; color: #F59E0B; font-weight: 800;">
                      ${'★'.repeat(Math.round(pf.rating || 5))} <span style="color:#0F172A;">${pf.rating}.0</span>
                    </div>
                  </div>
                  ${pf.title ? `<div style="font-weight: 700; font-size: 11.5px; color: #334155; margin-top: 2px;">${pf.title}</div>` : ''}
                  ${pf.comment ? `<div style="font-size: 11.5px; color: #64748B; font-style: italic; margin-top: 2px;">"${pf.comment}"</div>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
      fbContent.innerHTML = html;
    }
  }

  modal.style.display = 'flex';
  document.body.classList.add('modal-open');
  document.body.style.overflow = 'hidden';
  if (modalBody && prevScrollTop > 0) {
    modalBody.scrollTop = prevScrollTop;
  }
}

// Web Audio Chime for Status Update
function playStatusChime() {
  if (!state.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880, now + 0.1); // A5
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  } catch (e) {}
}

// Action notification banner
function showActionToast(msg) {
  const toast = document.getElementById('liveOrderToast');
  const title = document.getElementById('toastTitle');
  const desc = document.getElementById('toastDesc');
  if (!toast) return;
  if (title) title.textContent = '✓ Order Status Updated';
  if (desc) desc.textContent = msg;
  toast.style.display = 'flex';
  setTimeout(() => {
    if (toast) toast.style.display = 'none';
  }, 4000);
}

// Update Order Status via Server API
async function updateOrderStatus(orderId, newStatus) {
  try {
    if (!orderId || !newStatus) return;

    // Visual feedback while updating
    const allMatchingBtns = document.querySelectorAll(`[data-id="${orderId}"], .status-btn`);
    allMatchingBtns.forEach(b => b.style.opacity = '0.6');

    const res = await adminFetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    allMatchingBtns.forEach(b => b.style.opacity = '1');

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      alert(`Could not update status: ${errData.error || 'Server error ' + res.status}`);
      return;
    }

    const data = await res.json();
    if (data.success && data.order) {
      const updatedOrder = data.order;
      const targetClean = String(orderId).replace(/^hf-?/i, '');

      // Update state.orders
      const idx = state.orders.findIndex(o => 
        String(o.id) === String(orderId) ||
        String(o.orderNumber) === String(orderId) ||
        String(o.id).replace(/^hf-?/i, '') === targetClean ||
        String(o.orderNumber).replace(/^hf-?/i, '') === targetClean
      );

      if (idx !== -1) {
        state.orders[idx] = updatedOrder;
      } else {
        state.orders.unshift(updatedOrder);
      }

      // If modal is currently viewing this order, update it
      if (state.selectedOrder && (
        String(state.selectedOrder.id) === String(orderId) ||
        String(state.selectedOrder.orderNumber) === String(orderId) ||
        String(state.selectedOrder.id).replace(/^hf-?/i, '') === targetClean
      )) {
        state.selectedOrder = updatedOrder;
        openOrderDetailModal(updatedOrder);
      }

      renderKPIs();
      renderOrders();
      playStatusChime();
      showActionToast(`Order #${updatedOrder.orderNumber || updatedOrder.id} is now "${newStatus}"`);
    }
  } catch (err) {
    console.error('Failed to update order status:', err);
    alert('Failed to update status on server. Please check connection.');
  }
}

// Simulate Demo Customer Order
async function simulateCustomerOrder() {
  const sampleCustomerNames = [
    { name: 'Amit Sharma', phone: '9829014522', area: 'Vaishali Nagar, Jaipur', pin: '302021', lat: 26.9069, lng: 75.7412 },
    { name: 'Pooja Agarwal', phone: '9414022831', area: 'Malviya Nagar, Jaipur', pin: '302017', lat: 26.8524, lng: 75.8156 },
    { name: 'Vikram Singh', phone: '9828055610', area: 'Mansarovar, Jaipur', pin: '302020', lat: 26.8542, lng: 75.7612 },
    { name: 'Neha Choudhary', phone: '9783011499', area: 'C-Scheme, Ashok Nagar, Jaipur', pin: '302001', lat: 26.9124, lng: 75.8012 },
  ];

  const pick = sampleCustomerNames[Math.floor(Math.random() * sampleCustomerNames.length)];

  const sampleProducts = [
    { id: 'hw01', name: 'Claw Hammer 500g', price: 249, qty: 1, image: '/images/claw_hammer.jpg', brand: 'Stanley' },
    { id: 'san03', name: 'Bathroom Basin Faucet', price: 1450, qty: 1, image: '/images/basin_faucet.jpg', brand: 'Jaquar' },
    { id: 'hw03', name: 'Cordless Drill Machine', price: 3499, qty: 1, image: '/images/cordless_drill.jpg', brand: 'Bosch' },
  ];

  const orderNum = 'HF-' + Math.floor(10000 + Math.random() * 90000);
  const items = [sampleProducts[Math.floor(Math.random() * sampleProducts.length)]];
  const itemsTotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  const demoOrder = {
    id: orderNum,
    orderNumber: orderNum,
    userName: pick.name,
    userPhone: pick.phone,
    items,
    itemsTotal,
    deliveryCharge: 0,
    total: itemsTotal,
    deliveryTier: itemsTotal < 1000 ? '59min' : '1day',
    payment: 'UPI (PhonePe / GPay)',
    address: {
      flat: 'Plot 42, Floor 2',
      area: pick.area,
      city: 'Jaipur, Rajasthan',
      pincode: pick.pin,
      lat: pick.lat,
      lng: pick.lng,
      full: `Plot 42, Floor 2, ${pick.area}, Jaipur - ${pick.pin}`,
      type: 'Home',
    },
    placedAt: Date.now(),
  };

  try {
    const res = await adminFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(demoOrder),
    });

    if (res.ok) {
      await fetchLiveOrders();
    }
  } catch (e) {
    console.error('Error placing demo order:', e);
  }
}

// Utility
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Render Customer Reviews & Feedback Panel (Tab 5)
function renderFeedback() {
  const container = document.getElementById('feedbackStreamContainer');
  if (!container) return;

  const data = state.reviewsData || {
    avgDeliveryRating: 5.0,
    totalDeliveryRatings: 0,
    avgProductRating: 5.0,
    totalProductReviews: 0,
    deliveryFeedbacks: [],
    productReviews: [],
  };

  // KPIs
  safeSetText('kpiAvgDelivery', data.avgDeliveryRating ? data.avgDeliveryRating.toFixed(1) : '5.0');
  safeSetText('kpiDeliveryStars', '★'.repeat(Math.round(data.avgDeliveryRating || 5)));
  safeSetText('kpiTotalDeliveryFeedbacks', `Based on ${data.totalDeliveryRatings || 0} customer delivery ratings`);

  safeSetText('kpiAvgProduct', data.avgProductRating ? data.avgProductRating.toFixed(1) : '5.0');
  safeSetText('kpiProductStars', '★'.repeat(Math.round(data.avgProductRating || 5)));
  safeSetText('kpiTotalProductReviews', `Based on ${data.totalProductReviews || 0} verified product reviews`);

  // Calculate 5-star percentage
  const allRatings = [
    ...(data.deliveryFeedbacks || []).map((d) => d.rating || 5),
    ...(data.productReviews || []).map((p) => p.rating || 5),
  ];
  const fiveStars = allRatings.filter((r) => r >= 5).length;
  const pct = allRatings.length > 0 ? Math.round((fiveStars / allRatings.length) * 100) : 100;
  safeSetText('kpiFiveStarRate', `${pct}%`);

  // Counts for filter pills
  const totalFbCount = (data.deliveryFeedbacks?.length || 0) + (data.productReviews?.length || 0);
  safeSetText('countFbAll', totalFbCount);
  safeSetText('countFbDelivery', data.deliveryFeedbacks?.length || 0);
  safeSetText('countFbProduct', data.productReviews?.length || 0);

  // Combine or filter items
  let streamItems = [];

  if (state.activeFeedbackType === 'all' || state.activeFeedbackType === 'delivery') {
    (data.deliveryFeedbacks || []).forEach((df) => {
      streamItems.push({
        type: 'delivery',
        title: `Delivery Experience (${df.deliveryTier === '1day' ? '1-Day Heavy' : '59-Min Express'})`,
        rating: df.rating || 5,
        customerName: df.customerName || 'Customer',
        customerPhone: df.customerPhone || '',
        orderNumber: df.orderNumber || df.orderId,
        tags: df.tags || [],
        comment: df.comment || '',
        date: df.date || Date.now(),
      });
    });
  }

  if (state.activeFeedbackType === 'all' || state.activeFeedbackType === 'product') {
    (data.productReviews || []).forEach((pr) => {
      streamItems.push({
        type: 'product',
        title: pr.productName || 'Hardware Product Review',
        rating: pr.rating || 5,
        customerName: pr.userName || 'Customer',
        customerPhone: pr.userPhone || '',
        orderNumber: pr.orderId ? `Order #${pr.orderId}` : 'Verified Customer Review',
        reviewTitle: pr.title || '',
        comment: pr.comment || '',
        date: pr.createdAt || Date.now(),
      });
    });
  }

  // Sort by date newest first
  streamItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (streamItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 48px 20px; text-align: center;">
        <div style="font-size: 44px; margin-bottom: 10px;">⭐</div>
        <div style="font-weight: 800; font-size: 17px; margin-bottom: 4px; color: var(--brand-charcoal);">No Feedback Logged Yet</div>
        <div style="font-size: 13px; color: #64748B; max-width: 420px; margin: 0 auto; line-height: 1.5;">
          Whenever customers submit delivery ratings (stars, packaging, speed) or rate hardware products in the customer app, their feedback and comments will appear here automatically!
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="feedback-stream-list">
      ${streamItems
        .map((item) => {
          const isDelivery = item.type === 'delivery';
          const stars = '★'.repeat(Math.round(item.rating || 5)) + '☆'.repeat(5 - Math.round(item.rating || 5));
          const timeStr = new Date(item.date).toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return `
            <div class="feedback-stream-card ${isDelivery ? 'type-delivery' : 'type-product'}">
              <div class="fsc-header">
                <div class="fsc-meta-left">
                  <span class="fsc-type-tag ${isDelivery ? 'delivery' : 'product'}">
                    ${isDelivery ? '🚚 Delivery Feedback' : '📦 Product Review'}
                  </span>
                  <span class="fsc-order-ref">${item.orderNumber}</span>
                </div>
                <div class="fsc-stars-badge">
                  <span class="stars-gold">${stars}</span>
                  <strong>${item.rating}.0</strong>
                </div>
              </div>

              <div class="fsc-subject">${item.title}</div>

              ${
                item.tags && item.tags.length > 0
                  ? `
                <div class="fsc-tags-row">
                  ${item.tags.map((t) => `<span class="fsc-tag">${t}</span>`).join('')}
                </div>
              `
                  : ''
              }

              ${item.reviewTitle ? `<div class="fsc-review-title">${item.reviewTitle}</div>` : ''}

              ${
                item.comment
                  ? `
                <div class="fsc-comment-box">
                  "${item.comment}"
                </div>
              `
                  : '<div class="fsc-comment-none">No written note provided</div>'
              }

              <div class="fsc-footer">
                <div class="fsc-customer-info">
                  <span>👤 <b>${item.customerName}</b></span>
                  ${item.customerPhone ? `<span class="text-muted">• +91 ${item.customerPhone.slice(-10)}</span>` : ''}
                </div>
                <div class="fsc-time">${timeStr}</div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

