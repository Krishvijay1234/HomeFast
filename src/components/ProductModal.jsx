import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { SvgIcons } from './SvgIcons';
import { X, Star, Zap, CheckCircle, ShieldCheck, RefreshCw, Plus, Minus } from 'lucide-react';

export default function ProductModal({ product, onClose }) {
  const { cart, addToCart, updateCartQuantity } = useContext(AppContext);

  if (!product) return null;

  const cartItem = cart.find(item => item.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleIncrement = () => {
    if (quantity === 0) {
      addToCart(product, 1);
    } else {
      updateCartQuantity(product.id, quantity + 1);
    }
  };

  const handleDecrement = () => {
    updateCartQuantity(product.id, quantity - 1);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content product-detail-modal animate-fade-in" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="close-btn detail-close-btn" onClick={onClose}>
          <X size={24} />
        </button>

        <div className="product-detail-layout">
          {/* Visual Container */}
          <div className="product-detail-media">
            <div className="detail-svg-container">
              {product.image ? (
                <img src={product.image} alt={product.name} className="detail-product-svg" style={{ objectFit: 'cover', borderRadius: '20px' }} />
              ) : (
                <SvgIcons name={product.svgIcon} className="detail-product-svg" />
              )}
            </div>
            <div className="express-delivery-badge">
              <Zap size={14} className="fill-orange" />
              <span>Delivered in 59 Minutes Guaranteed</span>
            </div>
          </div>

          {/* Details Container */}
          <div className="product-detail-info">
            <div className="detail-meta-header">
              <span className="detail-brand">{product.brand}</span>
              <h2 className="detail-title">{product.name}</h2>
              
              <div className="detail-rating-row">
                <div className="stars-wrapper">
                  <Star size={16} className="star-icon fill-gold" />
                  <span className="rating-value">{product.rating.toFixed(1)}</span>
                </div>
                <span className="reviews-count-bold">{product.reviewsCount} Customer Reviews</span>
                <span className="category-pill-tag">{product.category}</span>
              </div>
            </div>

            <hr className="divider" />

            {/* Description */}
            <div className="detail-description-section">
              <p className="detail-desc-text">{product.description}</p>
              
              <h4 className="section-small-title">Key Highlights</h4>
              <ul className="highlights-list">
                {product.features.map((feat, idx) => (
                  <li key={idx} className="highlight-item">
                    <CheckCircle size={16} className="highlight-icon" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Specifications Table */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="specifications-section">
                <h4 className="section-small-title">Technical Specifications</h4>
                <div className="specs-table">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <div className="specs-row" key={key}>
                      <span className="spec-label">{key}</span>
                      <span className="spec-value">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <hr className="divider" />

            {/* Price & Checkout Row */}
            <div className="detail-purchase-row">
              <div className="detail-price-box">
                <span className="price-label">Price inclusive of GST</span>
                <div className="price-tag">
                  <span className="currency">₹</span>
                  <span className="value">{product.price.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="detail-cart-control">
                {product.stock <= 0 ? (
                  <button className="add-to-cart-large disabled" disabled>
                    Out of Stock
                  </button>
                ) : quantity === 0 ? (
                  <button className="add-to-cart-large" onClick={handleIncrement}>
                    Add to Cart
                  </button>
                ) : (
                  <div className="qty-selector-large">
                    <button className="qty-btn-large" onClick={handleDecrement}>
                      <Minus size={18} />
                    </button>
                    <span className="qty-count-large">{quantity}</span>
                    <button className="qty-btn-large" onClick={handleIncrement} disabled={quantity >= product.stock}>
                      <Plus size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Promises Guarantee */}
            <div className="promises-grid">
              <div className="promise-card">
                <ShieldCheck size={20} className="promise-icon" />
                <span>100% Genuine Brands</span>
              </div>
              <div className="promise-card">
                <Zap size={20} className="promise-icon" />
                <span>59 Min Fast Delivery</span>
              </div>
              <div className="promise-card">
                <RefreshCw size={20} className="promise-icon" />
                <span>Easy Returns & Exchange</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
