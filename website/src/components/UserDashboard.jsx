import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { SvgIcons } from './SvgIcons';
import DeliveryTracker from './DeliveryTracker';
import { Calendar, Package, Receipt, ArrowLeft, ExternalLink, RefreshCw, Star } from 'lucide-react';

export default function UserDashboard() {
  const { orders, setActiveOrderId, activeOrderId, setActiveTab } = useContext(AppContext);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="user-dashboard-container animate-fade-in">
      {/* If tracking active order, render the tracking page directly! */}
      {activeOrderId ? (
        <div className="active-tracking-wrapper">
          <button 
            className="back-to-history-btn" 
            onClick={() => setActiveOrderId(null)}
          >
            <ArrowLeft size={16} />
            <span>View All Order History</span>
          </button>
          <DeliveryTracker />
        </div>
      ) : (
        /* Otherwise, show full orders list and invoice manager */
        <div className="order-history-panel">
          <div className="section-title-wrap">
            <h2 className="section-title">My Orders</h2>
            <span className="section-subtitle">Manage addresses, active deliveries & invoice records</span>
          </div>

          {orders.length === 0 ? (
            <div className="no-orders-fallback">
              <Package size={48} className="text-slate-600 mb-4" />
              <h3>No Orders Placed Yet</h3>
              <p>You haven't ordered any hardware or building materials yet. Head back to the store to experience our 59-minute express delivery service!</p>
              <button className="primary-btn mt-6" onClick={() => setActiveTab('home')}>
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="orders-dashboard-grid">
              {/* Left Column: Orders History List */}
              <div className="orders-list-card">
                <h3 className="card-sub-title">Order Records</h3>
                <div className="orders-history-list">
                  {orders.map((order) => {
                    const isOrderActive = order.status !== 'delivered' && order.status !== 'cancelled';
                    return (
                      <div 
                        key={order.id} 
                        className={`history-order-item ${selectedInvoiceOrder?.id === order.id ? 'selected' : ''}`}
                        onClick={() => setSelectedInvoiceOrder(order)}
                      >
                        <div className="history-head-row">
                          <span className="history-id">#{order.id}</span>
                          <span className={`status-tag ${order.status}`}>
                            {order.status.toUpperCase()}
                          </span>
                        </div>
                        
                        <div className="history-meta-details">
                          <div className="meta-detail-row">
                            <Calendar size={13} />
                            <span>{formatDate(order.createdAt)}</span>
                          </div>
                          <div className="meta-detail-row">
                            <Package size={13} />
                            <span>{order.items.reduce((s, i) => s + i.quantity, 0)} Items Sourced</span>
                          </div>
                        </div>

                        <div className="history-footer-row">
                          <div className="history-price-wrap">
                            <span className="lbl">Paid:</span>
                            <span className="val">₹{order.billing.total.toLocaleString('en-IN')}</span>
                          </div>

                          {isOrderActive ? (
                            <button 
                              className="track-live-btn-small animate-pulse" 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveOrderId(order.id);
                              }}
                            >
                              Track Live →
                            </button>
                          ) : (
                            <span className="view-receipt-lbl">Click to view Invoice</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Invoice Viewer */}
              <div className="invoice-viewer-card">
                {selectedInvoiceOrder ? (
                  <div className="invoice-paper animate-fade-in">
                    <div className="invoice-brand-row">
                      <div className="invoice-logo">
                        <span className="logo-txt">Home<span className="orange">Fast</span></span>
                        <span className="invoice-title-badge">TAX INVOICE</span>
                      </div>
                      <div className="invoice-meta-right">
                        <span>Invoice No: <strong>INV-{selectedInvoiceOrder.id}</strong></span>
                        <span>Date: {new Date(selectedInvoiceOrder.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>

                    <hr className="invoice-divider-thick" />

                    <div className="invoice-billing-party-row">
                      <div className="party-box">
                        <span className="party-lbl">Seller Details</span>
                        <strong>HomeFast Retail Pvt. Ltd.</strong>
                        <span>Okhla Industrial Area, Phase II</span>
                        <span>New Delhi, 110020</span>
                        <span>GSTIN: 07AADCH4315M1Z1</span>
                      </div>
                      <div className="party-box text-right">
                        <span className="party-lbl">Shipping Destination</span>
                        <strong>Customer Account</strong>
                        <span className="dest-addr-invoice">{selectedInvoiceOrder.address}</span>
                        <span>Payment Mode: {selectedInvoiceOrder.paymentMethod}</span>
                      </div>
                    </div>

                    <table className="invoice-table">
                      <thead>
                        <tr>
                          <th>Item Sourced</th>
                          <th className="text-center">Rate</th>
                          <th className="text-center">Qty</th>
                          <th className="text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoiceOrder.items.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.name}</strong>
                              <span className="block text-xs text-slate-400">Brand: {item.brand} | HSN: 4412</span>
                            </td>
                            <td className="text-center">₹{item.price.toLocaleString('en-IN')}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-right">₹{(item.price * item.quantity).toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="invoice-calculation-block">
                      <div className="invoice-calc-row">
                        <span>Subtotal</span>
                        <span>₹{selectedInvoiceOrder.billing.subtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="invoice-calc-row">
                        <span>GST Tax (CGST 9% + SGST 9%)</span>
                        <span>₹{selectedInvoiceOrder.billing.tax.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="invoice-calc-row">
                        <span>Delivery & Handling Fee</span>
                        <span>₹{(selectedInvoiceOrder.billing.deliveryFee + selectedInvoiceOrder.billing.handlingFee)}</span>
                      </div>
                      {selectedInvoiceOrder.billing.discount > 0 && (
                        <div className="invoice-calc-row text-green font-bold">
                          <span>Promo Coupon Discount ({selectedInvoiceOrder.couponCode})</span>
                          <span>- ₹{selectedInvoiceOrder.billing.discount.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <hr className="invoice-calc-divider" />
                      <div className="invoice-calc-row grand-total font-bold">
                        <span>Grand Total Paid</span>
                        <span>₹{selectedInvoiceOrder.billing.total.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="invoice-footer-notes">
                      <p>This is a computer-generated tax invoice and does not require a physical signature.</p>
                      <p>Thank you for buying with HomeFast - Hardware in 59 Minutes!</p>
                    </div>

                  </div>
                ) : (
                  <div className="invoice-placeholder-card">
                    <Receipt size={36} className="text-slate-700 mb-3" />
                    <h4>Invoice Details</h4>
                    <p>Select any completed order from the list on the left to view and print the TAX INVOICE details.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
