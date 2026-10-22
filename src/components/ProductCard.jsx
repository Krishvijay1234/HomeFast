import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { SvgIcons } from './SvgIcons';
import { Star, Plus, Minus, Zap } from 'lucide-react';

export default function ProductCard({ product, onSelectProduct }) {
  const { cart, addToCart, updateCartQuantity } = useContext(AppContext);

  const cartItem = cart.find(item => item.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (quantity === 0) {
      addToCart(product, 1);
    } else {
      updateCartQuantity(product.id, quantity + 1);
    }
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    updateCartQuantity(product.id, quantity - 1);
  };

  return (
    <div className="product-card" onClick={() => onSelectProduct(product)}>
      {/* Visual Header with Delivery Badge */}
      <div className="product-visual-wrapper">
        {product.image ? (
          <img src={product.image} alt={product.name} className="product-svg-art" style={{ objectFit: 'cover', borderRadius: '12px' }} />
        ) : (
          <SvgIcons name={product.svgIcon} className="product-svg-art" />
        )}
        <div className="express-badge">
          <Zap size={10} className="fill-orange" />
          <span>{product.deliveryEstimate}</span>
        </div>
        {product.stock <= 0 && (
          <div className="out-of-stock-overlay">
            <span>OUT OF STOCK</span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="product-card-details">
        <span className="product-brand">{product.brand}</span>
        <h3 className="product-name truncate-2">{product.name}</h3>

        {/* Rating and Reviews */}
        <div className="product-rating-wrap">
          <div className="stars-wrapper">
            <Star size={13} className="star-icon fill-gold" />
            <span className="rating-value">{product.rating.toFixed(1)}</span>
          </div>
          <span className="reviews-count">({product.reviewsCount})</span>
        </div>

        {/* Stock Status Indicator */}
        <div className="stock-status-wrap">
          {product.stock > 0 && product.stock <= 10 ? (
            <span className="stock-warning">Only {product.stock} left in stock</span>
          ) : product.stock > 10 ? (
            <span className="stock-ok">In Stock</span>
          ) : (
            <span className="stock-critical">Restocking soon</span>
          )}
        </div>

        {/* Footer: Price and Cart Controls */}
        <div className="product-card-footer">
          <div className="price-wrap">
            <span className="currency-symbol">₹</span>
            <span className="price-value">{product.price.toLocaleString('en-IN')}</span>
          </div>

          <div className="action-control">
            {product.stock <= 0 ? (
              <button className="add-btn disabled" disabled>
                Unavailable
              </button>
            ) : quantity === 0 ? (
              <button className="add-btn" onClick={handleIncrement}>
                <span>ADD</span>
                <Plus size={14} className="add-plus-icon" />
              </button>
            ) : (
              <div className="qty-selector" onClick={(e) => e.stopPropagation()}>
                <button className="qty-btn" onClick={handleDecrement}>
                  <Minus size={14} />
                </button>
                <span className="qty-count">{quantity}</span>
                <button className="qty-btn" onClick={handleIncrement} disabled={quantity >= product.stock}>
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
