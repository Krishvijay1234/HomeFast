import React, { useState, useContext, useEffect } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Header from './components/Header';
import CategorySection from './components/CategorySection';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import UserDashboard from './components/UserDashboard';
import LoginPage from './components/LoginPage';
import { Zap, ShieldAlert, Signal, Wifi, Battery } from 'lucide-react';

function MainAppContent() {
  const { currentUser, activeTab, products, selectedCategory, searchQuery } = useContext(AppContext);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [timeString, setTimeString] = useState('15:00');

  // Real-time Status Bar clock
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const h = d.getHours().toString().padStart(2, '0');
      const m = d.getMinutes().toString().padStart(2, '0');
      setTimeString(`${h}:${m}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // Guard routing: check if user is logged in
  if (!currentUser) {
    return (
      <div className="smartphone-bezel-wrapper">
        <div className="smartphone-chassis">
          {/* Status Bar */}
          <div className="smartphone-status-bar">
            <span className="status-bar-time">{timeString}</span>
            <div className="status-bar-icons">
              <Signal size={12} className="status-icon" />
              <Wifi size={12} className="status-icon" />
              <Battery size={16} className="status-icon" />
            </div>
          </div>
          
          <LoginPage />

          {/* Home indicator bar */}
          <div className="smartphone-home-bar">
            <span className="home-bar-line"></span>
          </div>
        </div>
      </div>
    );
  }

  // Filtering products logic
  const filteredProducts = products.filter(prod => {
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="smartphone-bezel-wrapper">
      <div className="smartphone-chassis">
        {/* Status Bar */}
        <div className="smartphone-status-bar">
          <span className="status-bar-time">{timeString}</span>
          <div className="status-bar-icons">
            <Signal size={12} className="status-icon" />
            <Wifi size={12} className="status-icon" />
            <Battery size={16} className="status-icon" />
          </div>
        </div>

        <div className="app-layout">
          {/* Mobile Top & Sub Navigation */}
          <Header onCartToggle={() => setIsCartOpen(!isCartOpen)} />

          {/* Scrollable Main Area */}
          <main className="main-app-container-mobile">
            {activeTab === 'home' && (
              <div className="storefront animate-fade-in">
                {/* Category Navigation Cards */}
                <CategorySection />

                {/* Catalog Grid */}
                <section className="catalog-section">
                  <div className="section-title-wrap mb-4">
                    <h3 className="section-title">
                      {selectedCategory === 'All' ? 'Building Materials' : selectedCategory}
                    </h3>
                    <span className="section-subtitle">
                      {filteredProducts.length} items sourced from local warehouse
                    </span>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="empty-catalog-view">
                      <ShieldAlert size={36} className="text-slate-500 mb-2" />
                      <h4>No Products Found</h4>
                      <p>Try searching for a different construction or sanitary item.</p>
                    </div>
                  ) : (
                    <div className="catalog-grid">
                      {filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onSelectProduct={(p) => setSelectedProduct(p)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === 'orders' && <UserDashboard />}
          </main>

          {/* Compact App Footer */}
          <footer className="app-footer-mobile">
            <div className="footer-logo">
              <Zap className="text-green fill-green" size={14} />
              <strong>Home<span>Fast</span> Express</strong>
            </div>
            <p>© 2026 HomeFast Delivery. 59 Min Sourced Materials.</p>
          </footer>

          {/* Overlay Sheets */}
          <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
          
          {selectedProduct && (
            <ProductModal 
              product={selectedProduct} 
              onClose={() => setSelectedProduct(null)} 
            />
          )}
        </div>

        {/* Swipe Home Bar */}
        <div className="smartphone-home-bar">
          <span className="home-bar-line"></span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
