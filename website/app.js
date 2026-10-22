// ==========================================================================
// HomeFast Responsive Web Application — Core Logic
// Multi-Device Responsive eCommerce Storefront (Desktop, Tablet, Mobile)
// ==========================================================================

import { PRODUCTS_DATA, CATEGORIES_CONFIG, JAIPUR_AREAS, AVAILABLE_COUPONS } from './data/products.js';

// Global App State
const state = {
  products: [...PRODUCTS_DATA],
  cart: JSON.parse(localStorage.getItem('homefast_web_cart') || '[]'),
  selectedCategory: 'all',
  selectedBrands: new Set(),
  selectedPriceRange: 'all',
  filter59MinOnly: false,
  filterInStockOnly: true,
  filterFourStarPlus: false,
  searchQuery: '',
  sortBy: 'popular',
  currentLocation: JSON.parse(localStorage.getItem('homefast_web_location') || JSON.stringify(JAIPUR_AREAS[0])),
  appliedCoupon: null,
  tipAmount: 20,
  deliverySpeed: '59min',
  currentUser: JSON.parse(localStorage.getItem('homefast_web_user') || 'null'),
  userOrders: JSON.parse(localStorage.getItem('homefast_web_orders') || '[]'),
  activeTrackingOrder: null,
  activeModalProduct: null,
  leafletMap: null,
  riderMarker: null,
  routePolyline: null,
  trackingTimerInterval: null
};

// DOM Selectors
const DOM = {
  productsGrid: document.getElementById('productsGrid'),
  productsCount: document.getElementById('productsCount'),
  emptyProductsView: document.getElementById('emptyProductsView'),
  categoryNavList: document.getElementById('categoryNavList'),
  categoryCardsGrid: document.getElementById('categoryCardsGrid'),
  categoryFilterOptions: document.getElementById('categoryFilterOptions'),
  brandFilterOptions: document.getElementById('brandFilterOptions'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  searchInput: document.getElementById('searchInput'),
  mobileSearchInput: document.getElementById('mobileSearchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  searchSuggestions: document.getElementById('searchSuggestions'),
  sortSelector: document.getElementById('sortSelector'),
  filter59MinOnly: document.getElementById('filter59MinOnly'),
  filterInStockOnly: document.getElementById('filterInStockOnly'),
  filterFourStarPlus: document.getElementById('filterFourStarPlus'),
  filterSidebar: document.getElementById('filterSidebar'),
  mobileFilterBtn: document.getElementById('mobileFilterBtn'),
  activeFilterChips: document.getElementById('activeFilterChips'),

  // Header & Cart Elements
  currentLocName: document.getElementById('currentLocName'),
  currentLocEta: document.getElementById('currentLocEta'),
  locationPickerBtn: document.getElementById('locationPickerBtn'),
  cartToggleBtn: document.getElementById('cartToggleBtn'),
  cartCountBadge: document.getElementById('cartCountBadge'),
  cartHeaderTotal: document.getElementById('cartHeaderTotal'),
  accountBtn: document.getElementById('accountBtn'),
  accountBtnText: document.getElementById('accountBtnText'),

  // Cart Drawer
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartDrawer: document.getElementById('cartDrawer'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartDrawerCount: document.getElementById('cartDrawerCount'),
  cartEtaText: document.getElementById('cartEtaText'),
  cartItemsList: document.getElementById('cartItemsList'),
  cartEmptyState: document.getElementById('cartEmptyState'),
  cartFooter: document.getElementById('cartFooter'),
  couponCodeInput: document.getElementById('couponCodeInput'),
  applyCouponBtn: document.getElementById('applyCouponBtn'),
  couponFeedback: document.getElementById('couponFeedback'),
  billSubtotal: document.getElementById('billSubtotal'),
  billDeliveryFee: document.getElementById('billDeliveryFee'),
  billDeliveryInfo: document.getElementById('billDeliveryInfo'),
  billHandlingFee: document.getElementById('billHandlingFee'),
  billDiscountRow: document.getElementById('billDiscountRow'),
  billDiscountAmount: document.getElementById('billDiscountAmount'),
  billGstAmount: document.getElementById('billGstAmount'),
  billGrandTotal: document.getElementById('billGrandTotal'),
  proceedToCheckoutBtn: document.getElementById('proceedToCheckoutBtn'),
  checkoutBtnAmount: document.getElementById('checkoutBtnAmount'),

  // Mobile Bottom Bar & Floating Cart
  mobileCartFloatBar: document.getElementById('mobileCartFloatBar'),
  floatCartCount: document.getElementById('floatCartCount'),
  floatCartTotal: document.getElementById('floatCartTotal'),
  mobileBottomCartBadge: document.getElementById('mobileBottomCartBadge'),

  // Modals
  checkoutModalBackdrop: document.getElementById('checkoutModalBackdrop'),
  closeCheckoutModalBtn: document.getElementById('closeCheckoutModalBtn'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutFinalAmount: document.getElementById('checkoutFinalAmount'),

  trackingModalBackdrop: document.getElementById('trackingModalBackdrop'),
  closeTrackingModalBtn: document.getElementById('closeTrackingModalBtn'),
  printReceiptBtn: document.getElementById('printReceiptBtn'),

  productModalBackdrop: document.getElementById('productModalBackdrop'),
  closeProductModalBtn: document.getElementById('closeProductModalBtn'),

  accountModalBackdrop: document.getElementById('accountModalBackdrop'),
  closeAccountModalBtn: document.getElementById('closeAccountModalBtn'),

  locationModalBackdrop: document.getElementById('locationModalBackdrop'),
  closeLocationModalBtn: document.getElementById('closeLocationModalBtn'),
  locationAreasList: document.getElementById('locationAreasList'),

  toastContainer: document.getElementById('toastContainer')
};

// ==========================================================================
// Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initLocation();
  initUser();
  initCategories();
  initBrandFilters();
  initEventListeners();
  fetchLiveBackendProducts();
  renderProducts();
  updateCartUI();
  setupCarousel();
});

// Sync with Express backend if active
async function fetchLiveBackendProducts() {
  try {
    const res = await fetch('/api/products');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        // Merge or augment with existing local catalog
        const backendMap = new Map(data.map(p => [p.id, p]));
        state.products = state.products.map(p => {
          if (backendMap.has(p.id)) {
            const bp = backendMap.get(p.id);
            return { ...p, stock: bp.stock ?? p.stock, price: bp.price ?? p.price };
          }
          return p;
        });
        renderProducts();
      }
    }
  } catch (err) {
    console.log('Backend sync offline, using high-speed local catalog cache.');
  }
}

// ==========================================================================
// Location Setup
// ==========================================================================
function initLocation() {
  if (DOM.currentLocName && DOM.currentLocEta) {
    DOM.currentLocName.innerHTML = `${state.currentLocation.name}, Jaipur <span class="chevron-down">▾</span>`;
    DOM.currentLocEta.textContent = state.currentLocation.eta;
  }
  if (DOM.cartEtaText) {
    DOM.cartEtaText.textContent = `Dispatches to ${state.currentLocation.name} in ~${state.currentLocation.eta}`;
  }
  renderLocationModal();
}

function renderLocationModal() {
  if (!DOM.locationAreasList) return;
  DOM.locationAreasList.innerHTML = JAIPUR_AREAS.map(area => {
    const isActive = area.name === state.currentLocation.name;
    return `
      <div class="location-area-item ${isActive ? 'active' : ''}" onclick="window.selectDeliveryArea('${area.name}')">
        <div>
          <span class="area-name">${area.name}</span>
          <span class="area-hub">${area.hub} • PIN ${area.pincode}</span>
        </div>
        <span class="area-eta">⚡ ${area.eta}</span>
      </div>
    `;
  }).join('');
}

window.selectDeliveryArea = (areaName) => {
  const area = JAIPUR_AREAS.find(a => a.name === areaName);
  if (area) {
    state.currentLocation = area;
    localStorage.setItem('homefast_web_location', JSON.stringify(area));
    initLocation();
    closeAllModals();
    showToast(`Delivery location set to ${area.name} (ETA: ${area.eta})`, 'success');
  }
};

// ==========================================================================
// Category & Brand Setup
// ==========================================================================
function initCategories() {
  // 1. Category Navigation Strip
  if (DOM.categoryNavList) {
    DOM.categoryNavList.innerHTML = CATEGORIES_CONFIG.map(cat => {
      const isActive = state.selectedCategory === cat.id;
      return `
        <button class="category-nav-pill ${isActive ? 'active' : ''}" data-cat="${cat.id}" onclick="window.filterByCategory('${cat.id}')">
          <span class="cat-icon">${cat.icon}</span>
          <span>${cat.label}</span>
        </button>
      `;
    }).join('');
  }

  // 2. Category Showcase Cards
  if (DOM.categoryCardsGrid) {
    const counts = getCategoryItemCounts();
    DOM.categoryCardsGrid.innerHTML = CATEGORIES_CONFIG.filter(c => c.id !== 'all').map(cat => {
      const isActive = state.selectedCategory === cat.id;
      const count = counts[cat.id] || 0;
      return `
        <div class="category-card ${isActive ? 'active' : ''}" onclick="window.filterByCategory('${cat.id}')">
          <div class="category-card-icon">${cat.icon}</div>
          <div class="category-card-title">${cat.label}</div>
          <div class="category-card-sub">${count} Items in Jaipur</div>
        </div>
      `;
    }).join('');
  }

  // 3. Sidebar Category Radios
  if (DOM.categoryFilterOptions) {
    const counts = getCategoryItemCounts();
    DOM.categoryFilterOptions.innerHTML = CATEGORIES_CONFIG.map(cat => {
      const count = cat.id === 'all' ? state.products.length : (counts[cat.id] || 0);
      const isChecked = state.selectedCategory === cat.id;
      return `
        <label class="filter-checkbox-label">
          <input type="radio" name="sidebarCategory" value="${cat.id}" ${isChecked ? 'checked' : ''} onchange="window.filterByCategory('${cat.id}')" />
          <span>${cat.label} (${count})</span>
        </label>
      `;
    }).join('');
  }
}

function getCategoryItemCounts() {
  const counts = {};
  state.products.forEach(p => {
    counts[p.cat] = (counts[p.cat] || 0) + 1;
  });
  return counts;
}

function initBrandFilters() {
  if (!DOM.brandFilterOptions) return;
  const brands = [...new Set(state.products.map(p => p.brand).filter(Boolean))].sort();
  DOM.brandFilterOptions.innerHTML = brands.map(brand => {
    const count = state.products.filter(p => p.brand === brand).length;
    const isChecked = state.selectedBrands.has(brand);
    return `
      <label class="filter-checkbox-label">
        <input type="checkbox" value="${brand}" ${isChecked ? 'checked' : ''} onchange="window.toggleBrandFilter('${brand}')" />
        <span>${brand} (${count})</span>
      </label>
    `;
  }).join('');
}

window.toggleBrandFilter = (brand) => {
  if (state.selectedBrands.has(brand)) {
    state.selectedBrands.delete(brand);
  } else {
    state.selectedBrands.add(brand);
  }
  renderProducts();
  updateActiveFilterChips();
};

window.filterByCategory = (catId) => {
  state.selectedCategory = catId;
  initCategories();
  renderProducts();
  updateActiveFilterChips();
  // If clicked from hero or cards, smoothly scroll down to catalog
  const catalogEl = document.getElementById('catalogSection');
  if (catalogEl && window.scrollY < 200) {
    catalogEl.scrollIntoView({ behavior: 'smooth' });
  }
};

// ==========================================================================
// Filtering & Product Rendering Engine
// ==========================================================================
function getFilteredProducts() {
  let list = [...state.products];

  // Search query filter
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase().trim();
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  // Category filter
  if (state.selectedCategory !== 'all') {
    list = list.filter(p => p.cat === state.selectedCategory);
  }

  // Brand filter
  if (state.selectedBrands.size > 0) {
    list = list.filter(p => state.selectedBrands.has(p.brand));
  }

  // Price range filter
  if (state.selectedPriceRange === 'under500') {
    list = list.filter(p => p.price < 500);
  } else if (state.selectedPriceRange === '500-2000') {
    list = list.filter(p => p.price >= 500 && p.price <= 2000);
  } else if (state.selectedPriceRange === 'above2000') {
    list = list.filter(p => p.price > 2000);
  }

  // Delivery speed filter
  if (state.filter59MinOnly) {
    list = list.filter(p => p.deliveryEstimate && p.deliveryEstimate.includes('59'));
  }

  // Stock filter
  if (state.filterInStockOnly) {
    list = list.filter(p => (p.stock || 0) > 0);
  }

  // Rating filter
  if (state.filterFourStarPlus) {
    list = list.filter(p => (p.rating || 0) >= 4.5);
  }

  // Sorting
  if (state.sortBy === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (state.sortBy === 'speed') {
    list.sort((a, b) => (a.deliveryEstimate.includes('59') ? -1 : 1));
  } else {
    // Default popular / reviews count
    list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  }

  return list;
}

function renderProducts() {
  if (!DOM.productsGrid) return;
  const filtered = getFilteredProducts();

  if (DOM.productsCount) {
    DOM.productsCount.textContent = filtered.length;
  }

  if (filtered.length === 0) {
    DOM.productsGrid.style.display = 'none';
    if (DOM.emptyProductsView) DOM.emptyProductsView.style.display = 'block';
    return;
  }

  DOM.productsGrid.style.display = 'grid';
  if (DOM.emptyProductsView) DOM.emptyProductsView.style.display = 'none';

  DOM.productsGrid.innerHTML = filtered.map(product => {
    const cartItem = state.cart.find(item => item.id === product.id);
    const qty = cartItem ? cartItem.quantity : 0;
    const discount = product.mrp > product.price 
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100) 
      : 0;

    return `
      <article class="product-card" id="card-${product.id}">
        <!-- Image Area -->
        <div class="card-image-wrap" onclick="window.openProductModal('${product.id}')">
          <span class="card-badge-top-left">⚡ 59 MIN</span>
          ${product.tag ? `<span class="card-badge-top-right">${product.tag}</span>` : ''}
          <img 
            src="${product.image}" 
            alt="${product.name}" 
            loading="lazy" 
            onerror="this.onerror=null; this.src='/images/cordless_drill.jpg';" 
          />
          <button class="quick-view-hover-btn" type="button">Quick View</button>
        </div>

        <!-- Body -->
        <div class="card-body">
          <div class="card-brand">${product.brand || 'HomeFast'}</div>
          <h3 class="card-title" onclick="window.openProductModal('${product.id}')" title="${product.name}">
            ${product.name}
          </h3>
          <div class="card-unit">${product.unit || '1 pc'}</div>

          <div class="card-rating-row">
            <span class="card-rating-badge">★ ${product.rating || '4.8'}</span>
            <span class="card-reviews-count">(${product.reviews || 420})</span>
          </div>

          <!-- Footer with Price and Add Stepper -->
          <div class="card-footer-row">
            <div class="card-pricing">
              <span class="card-price">₹${product.price.toLocaleString('en-IN')}</span>
              ${product.mrp ? `
                <div class="card-mrp-row">
                  <span class="card-mrp">₹${product.mrp.toLocaleString('en-IN')}</span>
                  ${discount > 0 ? `<span class="card-discount-tag">${discount}% OFF</span>` : ''}
                </div>
              ` : ''}
            </div>

            <!-- Action Button / Stepper -->
            <div class="card-action-wrap" id="stepper-wrap-${product.id}">
              ${qty > 0 ? `
                <div class="card-qty-stepper">
                  <button class="stepper-btn" onclick="window.updateQuantity('${product.id}', -1)" aria-label="Decrease quantity">-</button>
                  <span class="stepper-val">${qty}</span>
                  <button class="stepper-btn" onclick="window.updateQuantity('${product.id}', 1)" aria-label="Increase quantity">+</button>
                </div>
              ` : `
                <button class="btn-card-add" onclick="window.addToCart('${product.id}')" aria-label="Add ${product.name} to cart">
                  + ADD
                </button>
              `}
            </div>

          </div>
        </div>
      </article>
    `;
  }).join('');
}

function updateActiveFilterChips() {
  if (!DOM.activeFilterChips) return;
  const chips = [];

  if (state.selectedCategory !== 'all') {
    const cat = CATEGORIES_CONFIG.find(c => c.id === state.selectedCategory);
    chips.push(`<span class="active-chip">Category: ${cat ? cat.label : state.selectedCategory} <button onclick="window.filterByCategory('all')">✕</button></span>`);
  }

  state.selectedBrands.forEach(b => {
    chips.push(`<span class="active-chip">Brand: ${b} <button onclick="window.toggleBrandFilter('${b}')">✕</button></span>`);
  });

  if (state.selectedPriceRange !== 'all') {
    chips.push(`<span class="active-chip">Price: ${state.selectedPriceRange} <button onclick="window.setPriceRange('all')">✕</button></span>`);
  }

  if (state.filter59MinOnly) {
    chips.push(`<span class="active-chip">⚡ 59-Min Only <button onclick="window.toggle59MinFilter()">✕</button></span>`);
  }

  if (state.searchQuery.trim()) {
    chips.push(`<span class="active-chip">Keyword: "${state.searchQuery}" <button onclick="window.clearSearch()">✕</button></span>`);
  }

  if (chips.length > 0) {
    DOM.activeFilterChips.style.display = 'flex';
    DOM.activeFilterChips.innerHTML = chips.join('');
  } else {
    DOM.activeFilterChips.style.display = 'none';
  }
}

window.resetAllFilters = () => {
  state.selectedCategory = 'all';
  state.selectedBrands.clear();
  state.selectedPriceRange = 'all';
  state.filter59MinOnly = false;
  state.filterInStockOnly = true;
  state.filterFourStarPlus = false;
  state.searchQuery = '';
  state.sortBy = 'popular';

  if (DOM.searchInput) DOM.searchInput.value = '';
  if (DOM.mobileSearchInput) DOM.mobileSearchInput.value = '';
  if (DOM.sortSelector) DOM.sortSelector.value = 'popular';
  if (DOM.filter59MinOnly) DOM.filter59MinOnly.checked = false;
  if (DOM.filterInStockOnly) DOM.filterInStockOnly.checked = true;
  if (DOM.filterFourStarPlus) DOM.filterFourStarPlus.checked = false;

  document.querySelectorAll('.price-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.range === 'all');
  });

  initCategories();
  initBrandFilters();
  renderProducts();
  updateActiveFilterChips();
  showToast('All filters cleared', 'info');
};

// ==========================================================================
// Cart Engine & Drawer
// ==========================================================================
window.addToCart = (productId) => {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const existing = state.cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      unit: product.unit,
      image: product.image,
      brand: product.brand,
      cat: product.cat,
      quantity: 1
    });
  }

  saveCart();
  renderProducts(); // Refresh button to stepper
  updateCartUI();
  showToast(`Added ${product.name} to cart`, 'success');
};

window.updateQuantity = (productId, delta) => {
  const index = state.cart.findIndex(item => item.id === productId);
  if (index === -1) return;

  state.cart[index].quantity += delta;
  if (state.cart[index].quantity <= 0) {
    state.cart.splice(index, 1);
  }

  saveCart();
  renderProducts();
  updateCartUI();
};

function saveCart() {
  localStorage.setItem('homefast_web_cart', JSON.stringify(state.cart));
}

function updateCartUI() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Free delivery over ₹499
  let deliveryFee = itemsSubtotal > 499 ? 0 : 49;
  if (itemsSubtotal === 0) deliveryFee = 0;

  // Coupon calculations
  let discount = 0;
  if (state.appliedCoupon && itemsSubtotal >= state.appliedCoupon.minOrder) {
    if (state.appliedCoupon.discount) {
      discount = state.appliedCoupon.discount;
    } else if (state.appliedCoupon.discountPercent) {
      discount = Math.min(state.appliedCoupon.maxDiscount || 9999, Math.round((itemsSubtotal * state.appliedCoupon.discountPercent) / 100));
    }
    if (state.appliedCoupon.freeDelivery) {
      deliveryFee = 0;
    }
  }

  const handlingFee = itemsSubtotal > 0 ? 15 : 0;
  const gstAmount = Math.round(itemsSubtotal * 0.18);
  const grandTotal = Math.max(0, itemsSubtotal + deliveryFee + handlingFee + (state.tipAmount || 0) - discount);

  // Update Header Badges
  if (DOM.cartCountBadge) DOM.cartCountBadge.textContent = totalCount;
  if (DOM.cartHeaderTotal) DOM.cartHeaderTotal.textContent = `₹${itemsSubtotal.toLocaleString('en-IN')}`;
  if (DOM.cartDrawerCount) DOM.cartDrawerCount.textContent = `${totalCount} items`;

  // Update Mobile Floating Cart
  if (DOM.mobileCartFloatBar) {
    if (totalCount > 0) {
      DOM.mobileCartFloatBar.style.display = 'flex';
      if (DOM.floatCartCount) DOM.floatCartCount.textContent = totalCount;
      if (DOM.floatCartTotal) DOM.floatCartTotal.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;
    } else {
      DOM.mobileCartFloatBar.style.display = 'none';
    }
  }
  if (DOM.mobileBottomCartBadge) {
    DOM.mobileBottomCartBadge.textContent = totalCount;
  }

  // Update Bill Summary
  if (DOM.billSubtotal) DOM.billSubtotal.textContent = `₹${itemsSubtotal.toLocaleString('en-IN')}`;
  if (DOM.billDeliveryFee) {
    DOM.billDeliveryFee.innerHTML = deliveryFee === 0 
      ? '<span class="text-success font-bold">FREE</span>' 
      : `₹${deliveryFee}`;
  }
  if (DOM.billHandlingFee) DOM.billHandlingFee.textContent = `₹${handlingFee}`;
  if (DOM.billGstAmount) DOM.billGstAmount.textContent = `₹${gstAmount.toLocaleString('en-IN')} (Incl.)`;
  if (DOM.billGrandTotal) DOM.billGrandTotal.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;
  if (DOM.checkoutBtnAmount) DOM.checkoutBtnAmount.textContent = `₹${grandTotal.toLocaleString('en-IN')} →`;
  if (DOM.checkoutFinalAmount) DOM.checkoutFinalAmount.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;

  // Discount row in bill
  if (DOM.billDiscountRow && DOM.billDiscountAmount) {
    if (discount > 0) {
      DOM.billDiscountRow.style.display = 'flex';
      DOM.billDiscountAmount.textContent = `-₹${discount.toLocaleString('en-IN')}`;
    } else {
      DOM.billDiscountRow.style.display = 'none';
    }
  }

  // Render items in cart drawer
  renderCartDrawerItems();
}

function renderCartDrawerItems() {
  if (!DOM.cartItemsList) return;

  if (state.cart.length === 0) {
    DOM.cartItemsList.style.display = 'none';
    if (DOM.cartFooter) DOM.cartFooter.style.display = 'none';
    if (DOM.cartEmptyState) DOM.cartEmptyState.style.display = 'block';
    return;
  }

  DOM.cartItemsList.style.display = 'flex';
  if (DOM.cartFooter) DOM.cartFooter.style.display = 'block';
  if (DOM.cartEmptyState) DOM.cartEmptyState.style.display = 'none';

  DOM.cartItemsList.innerHTML = state.cart.map(item => `
    <div class="cart-item-row" id="cart-row-${item.id}">
      <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='/images/cordless_drill.jpg';" />
      <div class="cart-item-details">
        <h4 class="cart-item-title">${item.name}</h4>
        <div class="cart-item-unit">${item.unit || '1 pc'} • ${item.brand || ''}</div>
        <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
      </div>
      <div class="cart-item-stepper">
        <button type="button" onclick="window.updateQuantity('${item.id}', -1)">-</button>
        <span>${item.quantity}</span>
        <button type="button" onclick="window.updateQuantity('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join('');
}

window.openCart = () => {
  if (DOM.cartBackdrop) {
    DOM.cartBackdrop.classList.add('open');
    DOM.cartBackdrop.setAttribute('aria-hidden', 'false');
  }
};

window.closeCart = () => {
  if (DOM.cartBackdrop) {
    DOM.cartBackdrop.classList.remove('open');
    DOM.cartBackdrop.setAttribute('aria-hidden', 'true');
  }
};

window.applyCouponCode = (code) => {
  const clean = (code || '').toUpperCase().trim();
  const coupon = AVAILABLE_COUPONS[clean];

  if (!coupon) {
    showCouponFeedback('Invalid coupon code. Try HOMEFAST150 or JAIPURFREE', 'error');
    return;
  }

  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (subtotal < coupon.minOrder) {
    showCouponFeedback(`Min. order value required is ₹${coupon.minOrder}`, 'error');
    return;
  }

  state.appliedCoupon = { code: clean, ...coupon };
  if (DOM.couponCodeInput) DOM.couponCodeInput.value = clean;
  showCouponFeedback(`✓ Coupon ${clean} applied: ${coupon.desc}`, 'success');
  updateCartUI();
  showToast(`Coupon ${clean} applied successfully!`, 'success');
};

function showCouponFeedback(msg, type) {
  if (DOM.couponFeedback) {
    DOM.couponFeedback.textContent = msg;
    DOM.couponFeedback.className = `coupon-feedback ${type}`;
    DOM.couponFeedback.style.display = 'block';
  }
}

// ==========================================================================
// Checkout & Live GPS Order Tracking Engine
// ==========================================================================
window.openCheckout = () => {
  if (state.cart.length === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }
  closeCart();
  if (DOM.checkoutModalBackdrop) {
    DOM.checkoutModalBackdrop.style.display = 'flex';
  }

  // Auto-fill user details if logged in
  if (state.currentUser) {
    const nameEl = document.getElementById('custName');
    const phoneEl = document.getElementById('custPhone');
    if (nameEl) nameEl.value = state.currentUser.name || '';
    if (phoneEl) phoneEl.value = state.currentUser.phone || '';
  }
};

function handleCheckoutSubmit(e) {
  e.preventDefault();
  
  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const landmark = document.getElementById('custLandmark').value.trim();
  const pincode = document.getElementById('custPincode').value.trim();
  const instructions = document.getElementById('custInstructions').value.trim();
  const paymentMethod = document.querySelector('input[name="paymentOption"]:checked')?.value || 'COD';

  if (!name || !phone || !address || !pincode) {
    showToast('Please fill all required fields', 'error');
    return;
  }

  const subtotal = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const deliveryFee = subtotal > 499 ? 0 : 49;
  const handlingFee = 15;
  const discount = state.appliedCoupon ? (state.appliedCoupon.discount || 0) : 0;
  const total = Math.max(0, subtotal + deliveryFee + handlingFee + state.tipAmount - discount);

  const orderNumber = `HF-${Math.floor(1000 + Math.random() * 9000)}`;
  const orderData = {
    id: `ord_${Date.now()}`,
    orderNumber,
    customer: {
      name,
      phone,
      address: `${address}, ${landmark ? landmark + ', ' : ''}${state.currentLocation.name}, Jaipur - ${pincode}`,
      area: state.currentLocation.name,
      pincode
    },
    items: [...state.cart],
    itemCount: state.cart.reduce((sum, i) => sum + i.quantity, 0),
    subtotal,
    deliveryFee,
    handlingFee,
    discount,
    tip: state.tipAmount,
    total,
    paymentMethod,
    deliveryTier: state.deliverySpeed,
    instructions,
    status: 'Rider in Transit',
    placedAt: new Date().toISOString(),
    etaMinutes: 24,
    hub: state.currentLocation.hub || 'Central Hub 1'
  };

  // 1. Post to Express backend server (so it appears in Owner Portal!)
  fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  }).catch(() => console.log('Offline order backup maintained.'));

  // 2. Save in local state & localStorage
  state.userOrders.unshift(orderData);
  localStorage.setItem('homefast_web_orders', JSON.stringify(state.userOrders));
  state.activeTrackingOrder = orderData;

  // 3. Clear Cart
  state.cart = [];
  saveCart();
  updateCartUI();
  renderProducts();

  // 4. Confetti Celebration
  if (window.confetti) {
    window.confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }

  // 5. Close Checkout and Open Live Tracking Modal
  if (DOM.checkoutModalBackdrop) DOM.checkoutModalBackdrop.style.display = 'none';
  showToast(`Order ${orderNumber} placed! Dispatching in 59 minutes`, 'success');
  openLiveTracking(orderData);
}

function openLiveTracking(order) {
  state.activeTrackingOrder = order;
  if (!DOM.trackingModalBackdrop) return;
  DOM.trackingModalBackdrop.style.display = 'flex';

  // Update order header info
  const numEl = document.getElementById('trackOrderNumber');
  const timeEl = document.getElementById('trackOrderTime');
  const addrEl = document.getElementById('trackAddressText');
  const paidEl = document.getElementById('trackTotalPaid');
  const itemsEl = document.getElementById('trackItemsPreview');

  if (numEl) numEl.textContent = `Order #${order.orderNumber}`;
  if (timeEl) timeEl.textContent = `Placed ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  if (addrEl) addrEl.textContent = order.customer.address;
  if (paidEl) paidEl.textContent = `₹${order.total.toLocaleString('en-IN')} (${order.paymentMethod})`;

  if (itemsEl) {
    itemsEl.innerHTML = order.items.map(it => `
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span>${it.quantity}x ${it.name}</span>
        <strong>₹${(it.price * it.quantity).toLocaleString('en-IN')}</strong>
      </div>
    `).join('');
  }

  // Initialize interactive Leaflet map
  setTimeout(() => initTrackingMap(order), 250);
}

function initTrackingMap(order) {
  const mapContainer = document.getElementById('liveTrackingMap');
  if (!mapContainer || !window.L) return;

  // Jaipur coordinates
  // Central Hub: Mansarovar [26.8530, 75.7620]
  // Customer delivery destination: [26.8720, 75.7890]
  const hubCoords = [26.8530, 75.7620];
  const destCoords = [26.8780, 75.7920];

  if (state.leafletMap) {
    state.leafletMap.remove();
    state.leafletMap = null;
  }

  const map = L.map('liveTrackingMap', { zoomControl: true }).setView([26.8655, 75.7770], 13);
  state.leafletMap = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);

  // Custom Hub Marker
  const hubIcon = L.divIcon({
    className: 'custom-hub-icon',
    html: `<div style="background:#0F172A; color:#FFB800; font-weight:800; font-size:12px; padding:6px 10px; border-radius:6px; border:2px solid #FFB800; box-shadow:0 4px 12px rgba(0,0,0,0.3); white-space:nowrap;">⚡ HomeFast Hub 1</div>`,
    iconSize: [120, 30],
    iconAnchor: [60, 15]
  });
  L.marker(hubCoords, { icon: hubIcon }).addTo(map).bindPopup('HomeFast Central Dispatch Warehouse');

  // Customer Destination Marker
  const destIcon = L.divIcon({
    className: 'custom-dest-icon',
    html: `<div style="background:#0C831F; color:#FFFFFF; font-weight:800; font-size:12px; padding:6px 10px; border-radius:6px; border:2px solid #FFFFFF; box-shadow:0 4px 12px rgba(0,0,0,0.3); white-space:nowrap;">📍 Delivery Destination</div>`,
    iconSize: [140, 30],
    iconAnchor: [70, 15]
  });
  L.marker(destCoords, { icon: destIcon }).addTo(map).bindPopup(order.customer.address);

  // Animated Route Polyline
  const routePoints = [
    hubCoords,
    [26.8590, 75.7690],
    [26.8650, 75.7750],
    [26.8710, 75.7820],
    destCoords
  ];

  L.polyline(routePoints, {
    color: '#0284C7',
    weight: 5,
    dashArray: '8, 8',
    opacity: 0.85
  }).addTo(map);

  // Animated Rider Marker
  const riderIcon = L.divIcon({
    className: 'custom-rider-icon',
    html: `<div style="background:#FFB800; color:#12161A; font-size:18px; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 0 15px rgba(255,184,0,0.8); border:2px solid #FFFFFF;">🏍️</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });

  const riderMarker = L.marker(routePoints[1], { icon: riderIcon }).addTo(map);
  state.riderMarker = riderMarker;

  // Animate rider along points
  let stepIndex = 1;
  if (state.trackingTimerInterval) clearInterval(state.trackingTimerInterval);
  state.trackingTimerInterval = setInterval(() => {
    stepIndex = (stepIndex + 1) % routePoints.length;
    riderMarker.setLatLng(routePoints[stepIndex]);
  }, 4000);
}

// Print invoice
function printOrderInvoice() {
  if (!state.activeTrackingOrder) return;
  const o = state.activeTrackingOrder;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Tax Invoice - ${o.orderNumber}</title>
      <style>
        body { font-family: sans-serif; padding: 40px; color: #111; max-width: 700px; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #222; padding-bottom: 15px; margin-bottom: 20px; }
        .title { font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background: #f4f4f4; }
        .total-box { text-align: right; margin-top: 20px; font-size: 18px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="title">⚡ HomeFast Delivery Technologies</div>
          <div>Jaipur Hub 1 • GSTIN: 08AAACH1234F1Z8</div>
        </div>
        <div>
          <h3>TAX INVOICE</h3>
          <div>Invoice #: ${o.orderNumber}</div>
          <div>Date: ${new Date(o.placedAt).toLocaleDateString()}</div>
        </div>
      </div>
      <div>
        <strong>Billed &amp; Delivered to:</strong><br>
        ${o.customer.name}<br>
        ${o.customer.phone}<br>
        ${o.customer.address}
      </div>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          ${o.items.map(it => `
            <tr>
              <td>${it.name} (${it.brand})</td>
              <td>${it.quantity}</td>
              <td>₹${it.price}</td>
              <td>₹${it.price * it.quantity}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="total-box">
        <div>Subtotal: ₹${o.subtotal}</div>
        <div>Delivery Fee: ₹${o.deliveryFee}</div>
        <div>Handling: ₹${o.handlingFee}</div>
        <div>Discount: -₹${o.discount}</div>
        <div><strong>Total Paid (${o.paymentMethod}): ₹${o.total}</strong></div>
      </div>
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

// ==========================================================================
// Product Quick View Modal
// ==========================================================================
window.openProductModal = (productId) => {
  const product = state.products.find(p => p.id === productId);
  if (!product || !DOM.productModalBackdrop) return;
  state.activeModalProduct = product;

  // Set Modal Data
  document.getElementById('modalBrand').textContent = product.brand || 'HomeFast Verified';
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalRating').textContent = `★ ${product.rating || '4.8'}`;
  document.getElementById('modalReviews').textContent = `(${product.reviews || '1,420'} verified reviews)`;
  document.getElementById('modalStock').textContent = `In Stock (${product.stock || 12} left)`;
  document.getElementById('modalPrice').textContent = `₹${product.price.toLocaleString('en-IN')}`;
  document.getElementById('modalMrp').textContent = product.mrp ? `₹${product.mrp.toLocaleString('en-IN')}` : '';
  document.getElementById('modalUnit').textContent = product.unit || '1 pc';
  document.getElementById('modalDesc').textContent = product.description || '';
  document.getElementById('modalApp').textContent = product.application || 'General building and maintenance.';

  const discount = product.mrp > product.price 
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100) 
    : 0;
  document.getElementById('modalSaveTag').textContent = discount > 0 ? `SAVE ${discount}%` : 'BEST PRICE';

  // Main Image
  const mainImg = document.getElementById('modalMainImg');
  if (mainImg) {
    mainImg.src = product.image;
    mainImg.onerror = () => { mainImg.src = '/images/cordless_drill.jpg'; };
  }

  // Thumbnails Gallery
  const thumbsRow = document.getElementById('modalThumbsRow');
  const gallery = (product.images && product.images.length > 0) ? product.images : [product.image];
  if (thumbsRow) {
    thumbsRow.innerHTML = gallery.map((imgSrc, idx) => `
      <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" onclick="window.switchModalImage('${imgSrc}', this)">
        <img src="${imgSrc}" alt="${product.name} thumb" onerror="this.src='/images/cordless_drill.jpg';" />
      </div>
    `).join('');
  }

  // Features List
  const featList = document.getElementById('modalFeaturesList');
  if (featList) {
    featList.innerHTML = (product.features || [
      'Engineered for long-lasting high load durability',
      'ISI certified manufacturing standards',
      'Easy to install with standard site tools'
    ]).map(f => `<li>${f}</li>`).join('');
  }

  // Specifications Table
  const specsTable = document.getElementById('modalSpecsTable');
  if (specsTable) {
    const specs = product.specs || {
      'Brand': product.brand || 'Standard',
      'Delivery': '⚡ 59 Minutes in Jaipur',
      'Warranty': '1 Year Manufacturer Guarantee'
    };
    specsTable.innerHTML = Object.entries(specs).map(([k, v]) => `
      <tr>
        <td>${k}</td>
        <td><strong>${v}</strong></td>
      </tr>
    `).join('');
  }

  // Stepper Quantity in Modal
  let modalQty = 1;
  const qtyEl = document.getElementById('modalQtyCount');
  const btnPriceEl = document.getElementById('modalBtnPrice');
  if (qtyEl) qtyEl.textContent = modalQty;
  if (btnPriceEl) btnPriceEl.textContent = `₹${(product.price * modalQty).toLocaleString('en-IN')}`;

  document.getElementById('modalMinusBtn').onclick = () => {
    if (modalQty > 1) {
      modalQty--;
      qtyEl.textContent = modalQty;
      btnPriceEl.textContent = `₹${(product.price * modalQty).toLocaleString('en-IN')}`;
    }
  };

  document.getElementById('modalPlusBtn').onclick = () => {
    modalQty++;
    qtyEl.textContent = modalQty;
    btnPriceEl.textContent = `₹${(product.price * modalQty).toLocaleString('en-IN')}`;
  };

  document.getElementById('modalAddToCartBtn').onclick = () => {
    for (let i = 0; i < modalQty; i++) {
      window.addToCart(product.id);
    }
    DOM.productModalBackdrop.style.display = 'none';
  };

  DOM.productModalBackdrop.style.display = 'flex';
};

window.switchModalImage = (src, thumbEl) => {
  const mainImg = document.getElementById('modalMainImg');
  if (mainImg) mainImg.src = src;
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  if (thumbEl) thumbEl.classList.add('active');
};

// ==========================================================================
// Customer Account & Profile
// ==========================================================================
function initUser() {
  if (state.currentUser) {
    if (DOM.accountBtnText) DOM.accountBtnText.textContent = state.currentUser.name || 'Account';
  } else {
    if (DOM.accountBtnText) DOM.accountBtnText.textContent = 'Login';
  }
}

window.openAccountModal = () => {
  if (!DOM.accountModalBackdrop) return;
  DOM.accountModalBackdrop.style.display = 'flex';

  const loginView = document.getElementById('loginView');
  const profileView = document.getElementById('profileView');

  if (state.currentUser) {
    if (loginView) loginView.style.display = 'none';
    if (profileView) {
      profileView.style.display = 'block';
      renderProfileOrders();
    }
  } else {
    if (loginView) loginView.style.display = 'block';
    if (profileView) profileView.style.display = 'none';
  }
};

function renderProfileOrders() {
  const nameEl = document.getElementById('profileName');
  const phoneEl = document.getElementById('profilePhone');
  const countEl = document.getElementById('profileOrdersCount');
  const listEl = document.getElementById('profileOrdersList');

  if (nameEl) nameEl.textContent = state.currentUser.name;
  if (phoneEl) phoneEl.textContent = `+91 ${state.currentUser.phone}`;
  if (countEl) countEl.textContent = state.userOrders.length;

  if (listEl) {
    if (state.userOrders.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:20px; color:#64748B;">No orders placed yet.</div>`;
      return;
    }

    listEl.innerHTML = state.userOrders.map(o => `
      <div class="profile-order-card">
        <div class="profile-order-top">
          <span>Order #${o.orderNumber}</span>
          <span class="text-success">₹${o.total.toLocaleString('en-IN')}</span>
        </div>
        <div style="font-size:11.5px; color:#64748B; margin-bottom:6px;">
          ${new Date(o.placedAt).toLocaleDateString()} • ${o.items.length} items
        </div>
        <button class="btn btn-outline-small" style="color:#0F172A; border-color:#CBD5E1;" onclick="window.viewTrackOrder('${o.id}')">
          ⚡ Track Order
        </button>
      </div>
    `).join('');
  }
}

window.viewTrackOrder = (orderId) => {
  const order = state.userOrders.find(o => o.id === orderId);
  if (order) {
    DOM.accountModalBackdrop.style.display = 'none';
    openLiveTracking(order);
  }
};

window.demoLogin = () => {
  state.currentUser = {
    id: 'usr_demo',
    name: 'Rajesh Sharma (Contractor)',
    phone: '9829012345',
    savedAddresses: ['Plot 42, Kalyan Nagar, Mansarovar, Jaipur']
  };
  localStorage.setItem('homefast_web_user', JSON.stringify(state.currentUser));
  initUser();
  window.openAccountModal();
  showToast('Logged in as Rajesh Sharma (Demo Contractor)', 'success');
};

// ==========================================================================
// Event Listeners & Interactions
// ==========================================================================
function initEventListeners() {
  // Search Inputs
  if (DOM.searchInput) {
    DOM.searchInput.addEventListener('input', (e) => handleSearchInput(e.target.value));
  }
  if (DOM.mobileSearchInput) {
    DOM.mobileSearchInput.addEventListener('input', (e) => handleSearchInput(e.target.value));
  }
  if (DOM.clearSearchBtn) {
    DOM.clearSearchBtn.addEventListener('click', window.clearSearch);
  }

  // Sort Selector
  if (DOM.sortSelector) {
    DOM.sortSelector.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });
  }

  // Speed & Stock Checkboxes
  if (DOM.filter59MinOnly) {
    DOM.filter59MinOnly.addEventListener('change', (e) => {
      state.filter59MinOnly = e.target.checked;
      renderProducts();
      updateActiveFilterChips();
    });
  }
  if (DOM.filterInStockOnly) {
    DOM.filterInStockOnly.addEventListener('change', (e) => {
      state.filterInStockOnly = e.target.checked;
      renderProducts();
    });
  }
  if (DOM.filterFourStarPlus) {
    DOM.filterFourStarPlus.addEventListener('change', (e) => {
      state.filterFourStarPlus = e.target.checked;
      renderProducts();
      updateActiveFilterChips();
    });
  }

  // Price Range Pills
  document.querySelectorAll('.price-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.price-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedPriceRange = btn.dataset.range;
      renderProducts();
      updateActiveFilterChips();
    });
  });

  // Mobile Filter Drawer Toggle
  if (DOM.mobileFilterBtn && DOM.filterSidebar) {
    DOM.mobileFilterBtn.addEventListener('click', () => {
      DOM.filterSidebar.classList.toggle('mobile-open');
    });
  }

  // Cart Buttons
  if (DOM.cartToggleBtn) DOM.cartToggleBtn.addEventListener('click', window.openCart);
  if (DOM.closeCartBtn) DOM.closeCartBtn.addEventListener('click', window.closeCart);
  if (DOM.cartBackdrop) {
    DOM.cartBackdrop.addEventListener('click', (e) => {
      if (e.target === DOM.cartBackdrop) window.closeCart();
    });
  }

  // Coupon Application
  if (DOM.applyCouponBtn) {
    DOM.applyCouponBtn.addEventListener('click', () => {
      const code = DOM.couponCodeInput ? DOM.couponCodeInput.value : '';
      window.applyCouponCode(code);
    });
  }

  // Delivery speed radios in cart
  document.querySelectorAll('input[name="cartDeliverySpeed"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.deliverySpeed = e.target.value;
      document.querySelectorAll('.speed-radio-label').forEach(l => l.classList.remove('active'));
      e.target.closest('.speed-radio-label')?.classList.add('active');
    });
  });

  // Tip buttons in cart
  document.querySelectorAll('.tip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.tipAmount = parseInt(btn.dataset.tip, 10) || 0;
      updateCartUI();
    });
  });

  // Checkout flow
  if (DOM.proceedToCheckoutBtn) {
    DOM.proceedToCheckoutBtn.addEventListener('click', window.openCheckout);
  }
  if (DOM.closeCheckoutModalBtn) {
    DOM.closeCheckoutModalBtn.addEventListener('click', () => {
      if (DOM.checkoutModalBackdrop) DOM.checkoutModalBackdrop.style.display = 'none';
    });
  }
  if (DOM.checkoutForm) {
    DOM.checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }

  // 1-Click Location Preset buttons in Checkout
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const pin = btn.dataset.pincode;
      const area = btn.dataset.area;
      const pinInput = document.getElementById('custPincode');
      if (pinInput) pinInput.value = pin;
      showToast(`Selected ${area} (PIN ${pin})`, 'info');
    });
  });

  // Payment radio cards in checkout
  document.querySelectorAll('.payment-radio-card input').forEach(radio => {
    radio.addEventListener('change', (e) => {
      document.querySelectorAll('.payment-radio-card').forEach(c => c.classList.remove('active'));
      e.target.closest('.payment-radio-card')?.classList.add('active');
    });
  });

  // Live Tracking Modal Close & Print
  if (DOM.closeTrackingModalBtn) {
    DOM.closeTrackingModalBtn.addEventListener('click', () => {
      if (DOM.trackingModalBackdrop) DOM.trackingModalBackdrop.style.display = 'none';
      if (state.trackingTimerInterval) clearInterval(state.trackingTimerInterval);
    });
  }
  if (DOM.printReceiptBtn) {
    DOM.printReceiptBtn.addEventListener('click', printOrderInvoice);
  }

  // Product Modal Close
  if (DOM.closeProductModalBtn) {
    DOM.closeProductModalBtn.addEventListener('click', () => {
      if (DOM.productModalBackdrop) DOM.productModalBackdrop.style.display = 'none';
    });
  }

  // Location Modal Toggle
  if (DOM.locationPickerBtn) {
    DOM.locationPickerBtn.addEventListener('click', () => {
      if (DOM.locationModalBackdrop) DOM.locationModalBackdrop.style.display = 'flex';
    });
  }
  if (DOM.closeLocationModalBtn) {
    DOM.closeLocationModalBtn.addEventListener('click', () => {
      if (DOM.locationModalBackdrop) DOM.locationModalBackdrop.style.display = 'none';
    });
  }

  // Account Modal
  if (DOM.accountBtn) {
    DOM.accountBtn.addEventListener('click', window.openAccountModal);
  }
  if (DOM.closeAccountModalBtn) {
    DOM.closeAccountModalBtn.addEventListener('click', () => {
      if (DOM.accountModalBackdrop) DOM.accountModalBackdrop.style.display = 'none';
    });
  }
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      state.currentUser = null;
      localStorage.removeItem('homefast_web_user');
      initUser();
      if (DOM.accountModalBackdrop) DOM.accountModalBackdrop.style.display = 'none';
      showToast('Logged out successfully', 'info');
    });
  }

  // Reset Filters Button
  if (DOM.resetFiltersBtn) {
    DOM.resetFiltersBtn.addEventListener('click', window.resetAllFilters);
  }

  // Close modals on Esc key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });
}

function handleSearchInput(query) {
  state.searchQuery = query;
  if (DOM.clearSearchBtn) {
    DOM.clearSearchBtn.style.display = query.trim() ? 'block' : 'none';
  }
  renderProducts();
  updateActiveFilterChips();
  renderSearchSuggestions(query);
}

function renderSearchSuggestions(query) {
  if (!DOM.searchSuggestions) return;
  if (!query.trim() || query.length < 2) {
    DOM.searchSuggestions.style.display = 'none';
    return;
  }

  const q = query.toLowerCase().trim();
  const matches = state.products.filter(p => 
    p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
  ).slice(0, 5);

  if (matches.length === 0) {
    DOM.searchSuggestions.style.display = 'none';
    return;
  }

  DOM.searchSuggestions.style.display = 'block';
  DOM.searchSuggestions.innerHTML = matches.map(p => `
    <div class="suggestion-item" onclick="window.selectSuggestion('${p.id}')">
      <img src="${p.image}" class="suggestion-img" alt="${p.name}" onerror="this.src='/images/cordless_drill.jpg';" />
      <div class="suggestion-info">
        <div class="suggestion-name">${p.name}</div>
        <div class="suggestion-cat">${p.brand} • ${p.categoryLabel || ''}</div>
      </div>
      <div class="suggestion-price">₹${p.price.toLocaleString('en-IN')}</div>
    </div>
  `).join('');
}

window.selectSuggestion = (productId) => {
  window.openProductModal(productId);
  if (DOM.searchSuggestions) DOM.searchSuggestions.style.display = 'none';
};

window.clearSearch = () => {
  state.searchQuery = '';
  if (DOM.searchInput) DOM.searchInput.value = '';
  if (DOM.mobileSearchInput) DOM.mobileSearchInput.value = '';
  if (DOM.clearSearchBtn) DOM.clearSearchBtn.style.display = 'none';
  if (DOM.searchSuggestions) DOM.searchSuggestions.style.display = 'none';
  renderProducts();
  updateActiveFilterChips();
};

function closeAllModals() {
  window.closeCart();
  if (DOM.checkoutModalBackdrop) DOM.checkoutModalBackdrop.style.display = 'none';
  if (DOM.trackingModalBackdrop) DOM.trackingModalBackdrop.style.display = 'none';
  if (DOM.productModalBackdrop) DOM.productModalBackdrop.style.display = 'none';
  if (DOM.accountModalBackdrop) DOM.accountModalBackdrop.style.display = 'none';
  if (DOM.locationModalBackdrop) DOM.locationModalBackdrop.style.display = 'none';
  if (DOM.filterSidebar) DOM.filterSidebar.classList.remove('mobile-open');
}

// Hero banner carousel auto-rotator
function setupCarousel() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.carousel-dots .dot');
  if (slides.length <= 1) return;

  let currentSlide = 0;
  setInterval(() => {
    currentSlide = (currentSlide + 1) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === currentSlide));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === currentSlide));
  }, 6000);

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.slide, 10);
      currentSlide = idx;
      slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
      dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    });
  });
}

// Toast notification helper
function showToast(message, type = 'info') {
  if (!DOM.toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ️'}</span>
    <span>${message}</span>
  `;
  DOM.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

window.scrollToSection = (sectionId) => {
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};
