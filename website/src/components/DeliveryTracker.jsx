import React, { useContext, useEffect, useRef } from 'react';
import { AppContext } from '../context/AppContext';
import { Zap, MapPin, Phone, User, Clock, CheckCircle2, ChevronRight, Check } from 'lucide-react';

export default function DeliveryTracker() {
  const { activeOrder, deliverySecondsLeft, updateOrderStatus } = useContext(AppContext);
  const canvasRef = useRef(null);

  // Format delivery time
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Determine active steps
  const getStepIndex = (status) => {
    switch (status) {
      case 'placed': return 0;
      case 'packed': return 1;
      case 'dispatched': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const currentStepIdx = activeOrder ? getStepIndex(activeOrder.status) : 0;

  // Render Map canvas
  useEffect(() => {
    if (!activeOrder || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;

    // Set canvas dimensions
    canvas.width = 500;
    canvas.height = 250;

    // Store Location (HomeFast Hub)
    const storeX = 80;
    const storeY = 120;

    // User Location (Home)
    const userX = 420;
    const userY = 120;

    // Rider Location (based on order riderCoords lat/lng simulation)
    // Map latitude [28.6250, 28.6139] -> X coordinates [80, 420]
    // Map longitude [77.2000, 77.2280] -> Y coordinates [120, 120] (let's add a curved road path)
    const getRiderCanvasCoords = () => {
      if (activeOrder.status === 'placed' || activeOrder.status === 'packed') {
        return { x: storeX, y: storeY };
      }
      if (activeOrder.status === 'delivered') {
        return { x: userX, y: userY };
      }

      // If dispatched, interpolate based on riderCoords
      // lat: 28.6250 (store) to 28.6139 (user)
      const latFraction = (28.6250 - activeOrder.riderCoords.lat) / (28.6250 - 28.6139);
      // Let's constrain fraction between 0 and 1
      const fraction = Math.max(0, Math.min(1, latFraction));

      // Curved road mapping: interpolate X and add sine wave to Y for curvy road effect!
      const rx = storeX + (userX - storeX) * fraction;
      const ry = storeY + (userY - storeY) * fraction + Math.sin(fraction * Math.PI) * 40;

      return { x: rx, y: ry };
    };

    const drawMap = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Grid Background (sleek gridlines)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 20) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // 2. Draw curved road path
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(storeX, storeY);
      // draw a curvy bezier road
      ctx.bezierCurveTo(180, 70, 320, 170, userX, userY);
      ctx.stroke();

      // Inner dashed lane markings
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(storeX, storeY);
      ctx.bezierCurveTo(180, 70, 320, 170, userX, userY);
      ctx.stroke();
      ctx.setLineDash([]); // reset

      // 3. Draw Store Node (HomeFast Hub)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(storeX, storeY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Store Label Inner Mark
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(storeX, storeY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Hub Text Label
      ctx.font = 'bold 11px Outfit, Inter, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText('HomeFast Hub', storeX, storeY - 22);

      // 4. Draw User Node (Delivery Destination)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(userX, userY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Destination Pin Inner Mark
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(userX, userY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.fillText('Your Location', userX, userY - 22);

      // 5. Draw Rider Location
      const rider = getRiderCanvasCoords();
      
      // Draw radar blinking waves around rider if on the way
      if (activeOrder.status === 'dispatched') {
        const pulseRadius = 15 + (Date.now() % 1000) * 0.015;
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rider.x, rider.y, pulseRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Rider Circle Icon
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rider.x, rider.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw truck symbol or dot inside rider circle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rider.x, rider.y, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillStyle = '#f97316';
      ctx.fillText('Rider', rider.x, rider.y + 20);

      animationId = requestAnimationFrame(drawMap);
    };

    drawMap();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [activeOrder]);

  if (!activeOrder) {
    return (
      <div className="no-active-order-view">
        <Clock size={48} className="text-slate-500 animate-pulse" />
        <h3>No Active Orders</h3>
        <p>You have no active shipments at the moment. Explore products and place an order to trigger express 59-minute tracking!</p>
      </div>
    );
  }

  const steps = [
    { label: 'Order Placed', time: '1 min ago', desc: 'Received & Confirmed' },
    { label: 'Packed & Ready', time: '5 mins ago', desc: 'Sourced from local hub' },
    { label: 'Out for Delivery', time: 'In transit', desc: 'Rider is on the way' },
    { label: 'Delivered', time: 'Arrived', desc: 'Package handed over' }
  ];

  return (
    <div className="tracker-container animate-fade-in">
      <div className="tracker-grid">
        
        {/* Left Column: Live Tracking Status */}
        <div className="tracker-live-panel">
          <div className="live-header-box">
            <div className="live-title-desc">
              <span className="live-order-id">ORDER #{activeOrder.id}</span>
              <h2>Tracking Your Hardware Order</h2>
            </div>
            
            {activeOrder.status !== 'delivered' && activeOrder.status !== 'cancelled' ? (
              <div className="countdown-timer-box">
                <Clock className="timer-clock-icon text-orange" size={24} />
                <div className="timer-numbers">
                  <span className="timer-val">{formatTimer(deliverySecondsLeft)}</span>
                  <span className="timer-lbl">Mins Remaining</span>
                </div>
              </div>
            ) : activeOrder.status === 'delivered' ? (
              <div className="delivery-success-badge">
                <CheckCircle2 size={20} />
                <span>DELIVERED IN TIME</span>
              </div>
            ) : (
              <div className="delivery-cancelled-badge">
                <span>CANCELLED</span>
              </div>
            )}
          </div>

          {/* Interactive Map Visual Simulator */}
          <div className="live-map-card">
            <div className="map-header">
              <span className="map-live-dot animate-ping"></span>
              <span className="map-header-lbl">LIVE VECTOR PATH SIMULATION</span>
            </div>
            <canvas ref={canvasRef} className="map-canvas-element" />
            <div className="map-legend">
              <div className="legend-item"><span className="legend-dot orange"></span><span>Hub</span></div>
              <div className="legend-item"><span className="legend-dot green"></span><span>Home</span></div>
              <div className="legend-item"><span className="legend-dot animate-pulse-orange"></span><span>Active Rider</span></div>
            </div>
          </div>

          {/* Rider contact box */}
          <div className="rider-card">
            <div className="rider-avatar">
              <User size={24} className="text-slate-200" />
            </div>
            <div className="rider-meta">
              <span className="rider-role">Express Delivery Partner</span>
              <h4 className="rider-name">{activeOrder.riderName}</h4>
              <span className="rider-phone-lbl">{activeOrder.riderPhone}</span>
            </div>
            <a href={`tel:${activeOrder.riderPhone}`} className="rider-call-btn">
              <Phone size={18} />
              <span>Call Rider</span>
            </a>
          </div>

          {/* Action to auto-advance order in client for convenience */}
          {activeOrder.status !== 'delivered' && activeOrder.status !== 'cancelled' && (
            <div className="demo-shortcuts-box">
              <span className="demo-lbl">Developer Demo Shortcuts:</span>
              <div className="demo-btns">
                <button className="demo-act-btn" onClick={() => updateOrderStatus(activeOrder.id, 'packed')}>Pack Items</button>
                <button className="demo-act-btn" onClick={() => updateOrderStatus(activeOrder.id, 'dispatched')}>Dispatch Rider</button>
                <button className="demo-act-btn" onClick={() => updateOrderStatus(activeOrder.id, 'delivered')}>Arrive & Deliver</button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Steps & Billing Summary */}
        <div className="tracker-summary-panel">
          {/* Stepper progress */}
          <div className="stepper-card">
            <h3 className="summary-title">Delivery Status</h3>
            <div className="stepper-vertical">
              {steps.map((step, idx) => {
                const isCompleted = idx < currentStepIdx;
                const isActive = idx === currentStepIdx;
                const isUpcoming = idx > currentStepIdx;

                return (
                  <div key={idx} className={`stepper-item ${isCompleted ? 'completed' : isActive ? 'active' : 'upcoming'}`}>
                    <div className="step-node-wrapper">
                      <div className="step-node">
                        {isCompleted ? <Check size={12} className="stroke-[3]" /> : idx + 1}
                      </div>
                      {idx < steps.length - 1 && <div className="step-connector"></div>}
                    </div>
                    <div className="step-info">
                      <div className="step-head-row">
                        <span className="step-label-txt">{step.label}</span>
                        {(isCompleted || isActive) && <span className="step-time-lbl">{step.time}</span>}
                      </div>
                      <span className="step-desc-txt">{step.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Details Invoice */}
          <div className="receipt-card">
            <h3 className="summary-title">Order Receipt</h3>
            <div className="receipt-items-list">
              {activeOrder.items.map((item) => (
                <div key={item.id} className="receipt-item-row">
                  <div className="receipt-item-info">
                    <span className="receipt-item-qty">{item.quantity}x</span>
                    <span className="receipt-item-name truncate">{item.name}</span>
                  </div>
                  <span className="receipt-item-price">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <hr className="receipt-divider" />

            <div className="receipt-billing-details">
              <div className="billing-row-sm">
                <span>Items Subtotal</span>
                <span>₹{activeOrder.billing.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="billing-row-sm">
                <span>GST Tax (18%)</span>
                <span>₹{activeOrder.billing.tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="billing-row-sm">
                <span>Delivery Partner Fee</span>
                <span>{activeOrder.billing.deliveryFee === 0 ? 'FREE' : `₹${activeOrder.billing.deliveryFee}`}</span>
              </div>
              <div className="billing-row-sm">
                <span>Packaging & Handling</span>
                <span>₹{activeOrder.billing.handlingFee}</span>
              </div>
              {activeOrder.billing.discount > 0 && (
                <div className="billing-row-sm text-green font-bold">
                  <span>Applied Promo Discount</span>
                  <span>- ₹{activeOrder.billing.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <hr className="receipt-divider-dashed" />
              <div className="billing-row-sm total-row">
                <span>Grand Total Paid ({activeOrder.paymentMethod})</span>
                <span>₹{activeOrder.billing.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="receipt-destination-card">
              <MapPin className="text-orange" size={16} />
              <div className="dest-meta">
                <span className="dest-lbl">Shipping To:</span>
                <p className="dest-addr truncate-2">{activeOrder.address}</p>
              </div>
            </div>

            {activeOrder.instructions && (
              <div className="receipt-instructions-box">
                <span className="instructions-lbl">Rider Instruction:</span>
                <p className="instructions-txt">"{activeOrder.instructions}"</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
