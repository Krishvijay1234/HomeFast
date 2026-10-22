import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

const MOCK_ADDRESSES = [
  "Flat A-402, Oakwood Residency, Sector 62, Noida",
  "Site Office, Block B, Landmark Heights, Whitefield, Bangalore",
  "Home: 12/B, Green Avenue, Near Central Park, Mumbai",
  "Plywood Workshop: Shed No. 4, Industrial Area Phase II, Okhla, New Delhi"
];

const MOCK_COUPONS = {
  "FAST50": { discount: 50, minOrder: 300, desc: "Rs. 50 off on orders above Rs. 300" },
  "HOMEBUILD10": { discountPercent: 10, maxDiscount: 500, minOrder: 1000, desc: "10% off up to Rs. 500 on orders above Rs. 1000" },
  "FREE59": { freeDelivery: true, minOrder: 500, desc: "Free 59-minute express delivery on orders above Rs. 500" }
};

export const AppProvider = ({ children }) => {
  // User Authentication
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('homefast_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authToken, setAuthToken] = useState(() => {
    return localStorage.getItem('homefast_token') || null;
  });

  const getAuthHeaders = () => {
    const token = authToken || localStorage.getItem('homefast_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  // Navigation states
  const [activeTab, setActiveTab] = useState('home'); // home, orders
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Database states fetched from Express Backend
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('homefast_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState([]);
  
  const [addresses, setAddresses] = useState(MOCK_ADDRESSES);
  const [currentAddress, setCurrentAddress] = useState(MOCK_ADDRESSES[0]);
  
  // Active tracking order ID
  const [activeOrderId, setActiveOrderId] = useState(() => {
    return localStorage.getItem('homefast_active_order_id') || null;
  });

  const [deliverySecondsLeft, setDeliverySecondsLeft] = useState(3540);

  // Sync session and cart to localstorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('homefast_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('homefast_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('homefast_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (activeOrderId) {
      localStorage.setItem('homefast_active_order_id', activeOrderId);
    } else {
      localStorage.removeItem('homefast_active_order_id');
    }
  }, [activeOrderId]);

  // Fetch initial products and user scoped orders from backend
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching products from server", err));

    if (currentUser && currentUser.phone) {
      fetch(`/api/orders?phone=${encodeURIComponent(currentUser.phone)}`, {
        headers: getAuthHeaders()
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => setOrders(Array.isArray(data) ? data : []))
        .catch(err => console.error("Error fetching orders from server", err));
    }
  }, [currentUser]);

  // Dynamic Polling for active order status updates
  useEffect(() => {
    if (!activeOrderId || !currentUser) return;

    const fetchStatus = () => {
      fetch(`/api/orders/${activeOrderId}?phone=${encodeURIComponent(currentUser.phone || '')}`, {
        headers: getAuthHeaders()
      })
        .then(res => {
          if (!res.ok) throw new Error("Order not found");
          return res.json();
        })
        .then(order => {
          // Update orders array with server computed details
          setOrders(prev => {
            const exists = prev.some(o => o.id === order.id);
            if (exists) {
              return prev.map(o => o.id === order.id ? order : o);
            }
            return [order, ...prev];
          });

          // Calculate countdown remaining seconds based on createdAt timestamp
          const orderTime = new Date(order.createdAt).getTime();
          const now = new Date().getTime();
          const elapsed = Math.floor((now - orderTime) / 1000);
          const totalDuration = 59 * 60; // 59 mins
          setDeliverySecondsLeft(Math.max(0, totalDuration - elapsed));
        })
        .catch(err => {
          console.error("Error polling order", err);
          setActiveOrderId(null);
        });
    };

    fetchStatus(); // initial call
    const interval = setInterval(fetchStatus, 3000); // poll every 3 seconds

    return () => clearInterval(interval);
  }, [activeOrderId, currentUser]);

  const activeOrder = orders.find(o => o.id === activeOrderId);

  // Cart operations
  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) } 
            : item
        );
      }
      return [...prev, { ...product, quantity: Math.min(product.stock, qty) }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    const product = products.find(p => p.id === productId);
    const maxStock = product ? product.stock : 99;
    
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(prev => prev.map(item => 
      item.id === productId 
        ? { ...item, quantity: Math.min(maxStock, quantity) } 
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Place order via API
  const placeOrder = (paymentMethod = 'UPI', couponCode = '', instructions = '') => {
    if (cart.length === 0) return;

    // Calculate billing
    const itemsSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let deliveryFee = itemsSubtotal > 500 ? 0 : 49;
    let discount = 0;

    const coupon = MOCK_COUPONS[couponCode];
    if (coupon && itemsSubtotal >= coupon.minOrder) {
      if (coupon.discount) {
        discount = coupon.discount;
      } else if (coupon.discountPercent) {
        discount = Math.min(coupon.maxDiscount, Math.round((itemsSubtotal * coupon.discountPercent) / 100));
      }
      if (coupon.freeDelivery) {
        deliveryFee = 0;
      }
    }

    const handlingFee = 15;
    const tax = Math.round((itemsSubtotal * 0.18)); // 18% GST
    const total = itemsSubtotal + deliveryFee + handlingFee + tax - discount;

    const billing = {
      subtotal: itemsSubtotal,
      deliveryFee,
      handlingFee,
      tax,
      discount,
      total
    };

    // Post order to Express server with auth headers
    fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        items: cart,
        address: currentAddress,
        userPhone: currentUser?.phone,
        userName: currentUser?.name,
        paymentMethod,
        instructions,
        couponCode,
        billing
      })
    })
      .then(res => res.json())
      .then(newOrder => {
        // Sync local states
        setOrders(prev => [newOrder, ...prev]);
        setActiveOrderId(newOrder.id);
        clearCart();
        
        // Refresh local products stock values
        fetch('/api/products')
          .then(res => res.json())
          .then(data => setProducts(data));

        setActiveTab('orders');
      })
      .catch(err => console.error("Error creating order on server", err));
  };

  const login = (phone, token = null, user = null) => {
    if (token && user) {
      setAuthToken(token);
      try { localStorage.setItem('homefast_token', token); } catch (_) {}
      setCurrentUser(user);
      setActiveTab('home');
      return;
    }

    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          if (resData.token) {
            setAuthToken(resData.token);
            try { localStorage.setItem('homefast_token', resData.token); } catch (_) {}
          }
          setCurrentUser(resData.user);
          setActiveTab('home');
        }
      })
      .catch(err => console.error("Error during server login authentication", err));
  };

  const logout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    try { localStorage.removeItem('homefast_token'); } catch (_) {}
    clearCart();
    setActiveOrderId(null);
    setActiveTab('home');
    setOrders([]);
  };

  const addAddress = (newAddr) => {
    if (newAddr && !addresses.includes(newAddr)) {
      setAddresses(prev => [...prev, newAddr]);
      setCurrentAddress(newAddr);
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      login,
      logout,
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      selectedCategory,
      setSelectedCategory,
      products,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      orders,
      activeOrderId,
      setActiveOrderId,
      activeOrder,
      deliverySecondsLeft,
      placeOrder,
      addresses,
      currentAddress,
      setCurrentAddress,
      addAddress,
      coupons: MOCK_COUPONS
    }}>
      {children}
    </AppContext.Provider>
  );
};
