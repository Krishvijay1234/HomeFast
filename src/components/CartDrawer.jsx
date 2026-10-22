import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { SvgIcons } from './SvgIcons';
import { X, Trash2, Plus, Minus, Ticket, MapPin, CreditCard, ChevronRight, Zap, AlertTriangle } from 'lucide-react';

export default function CartDrawer({ isOpen, onClose }) {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    currentAddress,
    coupons
  } = useContext(AppContext);

  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [instructions, setInstructions] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isOpen) return null;

  const itemsSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let deliveryFee = itemsSubtotal > 500 ? 0 : 49;
  let discount = 0;

  // Apply Coupon Logic
  const activeCoupon = coupons[appliedCoupon];
  if (activeCoupon && itemsSubtotal >= activeCoupon.minOrder) {
    if (activeCoupon.discount) {
      discount = activeCoupon.discount;
    } else if (activeCoupon.discountPercent) {
      discount = Math.min(activeCoupon.maxDiscount, Math.round((itemsSubtotal * activeCoupon.discountPercent) / 100));
    }
    if (activeCoupon.freeDelivery) {
      deliveryFee = 0;
    }
  }

  const handlingFee = itemsSubtotal > 0 ? 15 : 0;
  const tax = Math.round((itemsSubtotal * 0.18)); // 18% standard GST
  const grandTotal = Math.max(0, itemsSubtotal + deliveryFee + handlingFee + tax - discount);

  const handleApplyCoupon = (code) => {
    const coupon = coupons[code.toUpperCase()];
    if (!coupon) {
      setCouponError('Invalid coupon code');
      return;
    }
    if (itemsSubtotal < coupon.minOrder) {
      setCouponError(`Min. order value required is ₹${coupon.minOrder}`);
      return;
    }
    setAppliedCoupon(code.toUpperCase());
    setCouponInput(code.toUpperCase());
    setCouponError('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    setCouponInput('');
    setCouponError('');
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    placeOrder(paymentMethod, appliedCoupon, instructions);
    onClose();
  };

  return (
    <div className="cart-backdrop" onClick={onClose}>
      <div className="cart-drawer animate-slide-in" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-header">
          <div className="cart-header-title">
            <span className="cart-title-text">My Cart</span>
            <span className="cart-item-count">({cart.length} items)</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="empty-cart-view">
            <SvgIcons name="drawer" className="empty-cart-svg" />
            <h3>Your cart is empty</h3>
            <p>Add products from our premium catalog of hardware and plywood to get started!</p>
            <button className="primary-btn mt-6" onClick={onClose}>
              Start Shopping
            </button>
          </div>
        ) : (
          /* Cart Content Scrollable Area */
          <>
            <div className="cart-scrollable-content">
              {/* Delivery Speed Notice */}
              <div className="delivery-promise-box">
                <Zap size={16} className="fill-orange text-orange" />
                <div className="promise-desc">
                  <h4>59 Mins Delivery Guaranteed</h4>
                  <p>HomeFast Express partners will deliver your structural hardware within 59 mins!</p>
                </div>
              </div>

              {/* Items List */}
              <div className="cart-items-section">
                <h4 className="cart-section-title">Items Added</h4>
                <div className="cart-items-list">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-item-image">
                        <SvgIcons name={item.svgIcon} className="w-10 h-10" />
                      </div>
                      <div className="cart-item-meta">
                        <span className="cart-item-brand">{item.brand}</span>
                        <h5 className="cart-item-name">{item.name}</h5>
                        <div className="cart-item-price-row">
                          <span className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</span>
                          <span className="cart-item-total">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      <div className="cart-item-controls">
                        <div className="qty-selector-mini">
                          <button className="qty-btn-mini" onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>
                            <Minus size={12} />
                          </button>
                          <span className="qty-count-mini">{item.quantity}</span>
                          <button className="qty-btn-mini" onClick={() => updateCartQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}>
                            <Plus size={12} />
                          </button>
                        </div>
                        <button className="item-delete-btn" onClick={() => removeFromCart(item.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Address Section summary */}
              <div className="cart-address-section">
                <h4 className="cart-section-title">Delivery Location</h4>
                <div className="cart-address-card">
                  <MapPin className="text-orange" size={20} />
                  <div className="address-desc">
                    <span className="addr-label">Delivering to:</span>
                    <p className="addr-text">{currentAddress}</p>
                  </div>
                </div>
              </div>

              {/* Promo Coupon Section */}
              <div className="cart-promo-section">
                <h4 className="cart-section-title">Coupons & Offers</h4>
                {!appliedCoupon ? (
                  <div className="promo-input-row">
                    <input
                      type="text"
                      placeholder="ENTER PROMO CODE (e.g. FAST50)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="promo-input"
                    />
                    <button className="apply-coupon-btn" onClick={() => handleApplyCoupon(couponInput)}>
                      Apply
                    </button>
                  </div>
                ) : (
                  <div className="coupon-applied-badge">
                    <div className="badge-left">
                      <Ticket size={16} className="text-green" />
                      <span>Code <strong>{appliedCoupon}</strong> Applied!</span>
                    </div>
                    <button className="remove-coupon-btn" onClick={handleRemoveCoupon}>
                      Remove
                    </button>
                  </div>
                )}
                {couponError && <p className="coupon-error-text"><AlertTriangle size={12} /> {couponError}</p>}

                {/* Quick Coupon suggestions */}
                {!appliedCoupon && (
                  <div className="quick-coupons">
                    {Object.entries(coupons).map(([code, details]) => (
                      <div 
                        key={code} 
                        className={`quick-coupon-pill ${itemsSubtotal >= details.minOrder ? 'available' : 'locked'}`}
                        onClick={() => itemsSubtotal >= details.minOrder && handleApplyCoupon(code)}
                      >
                        <span className="coupon-code-pill">{code}</span>
                        <span className="coupon-desc-pill">{details.desc}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Methods */}
              <div className="cart-payment-section">
                <h4 className="cart-section-title">Payment Mode</h4>
                <div className="payment-options-grid">
                  {['UPI', 'Card', 'NetBanking', 'COD'].map((mode) => (
                    <button
                      key={mode}
                      className={`payment-mode-btn ${paymentMethod === mode ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod(mode)}
                    >
                      <CreditCard size={16} />
                      <span>{mode === 'COD' ? 'Cash on Delivery' : mode}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Instructions */}
              <div className="cart-instructions-section">
                <h4 className="cart-section-title">Delivery Instructions (Optional)</h4>
                <textarea
                  placeholder="e.g. Call before delivery, Leave with security guard, Ring door bell..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="instructions-textarea"
                />
              </div>

              {/* Pricing breakdown */}
              <div className="cart-billing-section">
                <h4 className="cart-section-title">Bill Details</h4>
                <div className="billing-sheet">
                  <div className="billing-row">
                    <span>Items Subtotal</span>
                    <span>₹{itemsSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="billing-row">
                    <span>Express Delivery Fee</span>
                    <span className={deliveryFee === 0 ? 'text-green font-bold' : ''}>
                      {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="billing-row">
                    <span>Packaging & Handling</span>
                    <span>₹{handlingFee}</span>
                  </div>
                  <div className="billing-row">
                    <span>GST Tax (18% Standard)</span>
                    <span>₹{tax.toLocaleString('en-IN')}</span>
                  </div>
                  {discount > 0 && (
                    <div className="billing-row discount-row text-green">
                      <span>Applied Promo Discount</span>
                      <span>- ₹{discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <hr className="billing-divider" />
                  <div className="billing-row grand-total-row">
                    <span>Grand Total</span>
                    <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Checkout Action Panel */}
            <div className="cart-footer-panel">
              <div className="footer-price-summary">
                <span className="total-label">Grand Total</span>
                <span className="total-val">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
              <button className="primary-btn checkout-btn" onClick={handleCheckout}>
                <span>Place Order in 59 Mins</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
