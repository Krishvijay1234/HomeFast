import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Search, ShoppingCart, MapPin, Zap, X, User, Menu, Phone, Ticket, Layers, Package } from 'lucide-react';

export default function Header({ onCartToggle }) {
  const {
    currentUser,
    logout,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    cart,
    addresses,
    currentAddress,
    setCurrentAddress,
    addAddress,
    activeOrder,
    deliverySecondsLeft
  } = useContext(AppContext);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddressInput, setNewAddressInput] = useState('');
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (newAddressInput.trim()) {
      addAddress(newAddressInput.trim());
      setNewAddressInput('');
      setShowAddressModal(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <header className="sticky-header">
      {/* Mobile Top Navigation Bar */}
      <div className="header-container-mobile">
        {/* Hamburger Menu Icon */}
        <button className="hamburger-btn" onClick={() => setIsSideMenuOpen(true)}>
          <Menu size={22} />
        </button>

        {/* Logo Branding */}
        <div className="logo-section" onClick={() => { setActiveTab('home'); setSearchQuery(''); }}>
          <div className="logo-wrapper">
            <Zap className="logo-icon" size={18} />
            <span className="logo-text">Home<span className="green-txt">Fast</span></span>
          </div>
        </div>

        {/* Cart Trigger */}
        <button className="cart-btn-mobile" onClick={onCartToggle}>
          <ShoppingCart size={18} />
          {cartItemsCount > 0 && <span className="cart-badge-mobile">{cartItemsCount}</span>}
        </button>
      </div>

      {/* Mobile Sub-header: Location & Search */}
      <div className="header-sub-mobile">
        {/* Compact Location Selector */}
        <div className="location-selector-mobile" onClick={() => setShowAddressModal(true)}>
          <MapPin size={12} className="text-slate-800" />
          <span className="location-address-mobile truncate">{currentAddress}</span>
        </div>

        {/* Search Input Box */}
        <div className="search-container-mobile">
          <Search className="search-icon-mobile" size={16} />
          <input
            type="text"
            placeholder="Search cement, plywood, faucets, tools..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTab !== 'home') setActiveTab('home');
            }}
            className="search-input-mobile"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="search-clear-btn-mobile">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Floating Active Order Notification Bar */}
      {activeOrder && activeOrder.status !== 'delivered' && activeOrder.status !== 'cancelled' && (
        <div className="active-order-banner" onClick={() => setActiveTab('orders')}>
          <div className="banner-content">
            <Zap size={14} className="spinning-icon" />
            <span>
              Order <strong>#{activeOrder.id}</strong> is {activeOrder.status.toUpperCase()}! ({formatTimer(deliverySecondsLeft)})
            </span>
          </div>
          <button className="banner-link-btn">Track →</button>
        </div>
      )}

      {/* Left Slide-in Hamburger Menu Drawer */}
      {isSideMenuOpen && (
        <div className="side-menu-backdrop" onClick={() => setIsSideMenuOpen(false)}>
          <div className="side-menu-drawer animate-slide-in-left" onClick={(e) => e.stopPropagation()}>
            
            {/* Drawer Header Profile */}
            <div className="side-menu-profile">
              <div className="profile-avatar">
                <User size={24} className="text-slate-700" />
              </div>
              <div className="profile-meta-info">
                <h4>HomeFast Account</h4>
                {currentUser && <span className="profile-phone-num">+91 {currentUser.phone}</span>}
              </div>
              <button className="side-menu-close-btn" onClick={() => setIsSideMenuOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Drawer Menu Items */}
            <div className="side-menu-body">
              <button 
                className={`side-menu-item ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => { setActiveTab('home'); setIsSideMenuOpen(false); }}
              >
                <Layers size={18} />
                <span>Shop Catalog</span>
              </button>
              
              <button 
                className={`side-menu-item ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => { setActiveTab('orders'); setIsSideMenuOpen(false); }}
              >
                <Package size={18} />
                <span>My Orders</span>
              </button>

              <button 
                className="side-menu-item"
                onClick={() => {
                  setIsSideMenuOpen(false);
                  alert("💰 Current Active Coupon Codes:\n\n1. FAST50 - Flat ₹50 discount on orders above ₹300\n2. HOMEBUILD10 - 10% off up to ₹500 on orders above ₹1000\n3. FREE59 - Free 59-minute express delivery on orders above ₹500");
                }}
              >
                <Ticket size={18} />
                <span>Active Coupons</span>
              </button>
              
              <button 
                className="side-menu-item"
                onClick={() => {
                  setIsSideMenuOpen(false);
                  setShowAddressModal(true);
                }}
              >
                <MapPin size={18} />
                <span>Manage Locations</span>
              </button>

              <hr className="drawer-divider" />

              {/* Call support */}
              <div className="drawer-support-box">
                <span className="support-title-lbl">Customer Support Hotline</span>
                <a href="tel:+919988776655" className="support-link-btn">
                  <Phone size={14} />
                  <span>+91 99887 76655</span>
                </a>
              </div>

              {currentUser && (
                <button 
                  className="side-menu-item logout-menu-item"
                  onClick={() => { logout(); setIsSideMenuOpen(false); }}
                >
                  <X size={18} />
                  <span>Log Out Session</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Address Selection Modal */}
      {showAddressModal && (
        <div className="modal-backdrop" onClick={() => setShowAddressModal(false)}>
          <div className="modal-content address-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Select Delivery Address</h3>
              <button className="close-btn" onClick={() => setShowAddressModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="addresses-list">
              {addresses.map((addr, idx) => (
                <div 
                  key={idx} 
                  className={`address-item ${currentAddress === addr ? 'selected' : ''}`}
                  onClick={() => {
                    setCurrentAddress(addr);
                    setShowAddressModal(false);
                  }}
                >
                  <MapPin className="addr-pin" size={18} />
                  <span className="addr-text">{addr}</span>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddAddress} className="add-address-form">
              <h4>Add a new location</h4>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Enter address details (flat, block, city)"
                  value={newAddressInput}
                  onChange={(e) => setNewAddressInput(e.target.value)}
                  className="address-input"
                  required
                />
                <button type="submit" className="add-addr-btn">
                  <span>Add</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
