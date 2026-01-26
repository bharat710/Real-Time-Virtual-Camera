import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { ClipboardList, User, Calendar, MapPin, Truck, CheckCircle, RefreshCw } from 'lucide-react';

export const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminOrders();
      setOrders(data || []);
    } catch (err) {
      setError('Failed to fetch administrator orders list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await api.updateOrderStatus(orderId, newStatus);
      // Refresh list
      const data = await api.getAdminOrders();
      setOrders(data || []);
    } catch (err) {
      setError('Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'DELIVERED': return 'badge-success';
      case 'PAID':
      case 'SHIPPED': return 'badge-primary';
      case 'PLACED': return 'badge-warning';
      default: return 'badge-secondary';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Store Orders</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Fulfill orders and manage statuses</p>
      </header>

      {error && <div className="auth-error-banner" style={{ marginBottom: '20px' }}>{error}</div>}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <ClipboardList size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <h3>No Orders Found</h3>
          <p style={{ marginTop: '8px' }}>Customers haven't placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map(order => (
            <div key={order.id} className="glass-panel" style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', alignItems: 'start', position: 'relative' }}>
              
              {/* Order Info */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: '700', fontFamily: 'monospace' }}>#{order.id}</span>
                  <span className={`badge ${getStatusBadgeClass(order.status)}`}>{order.status}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} />
                    <span>{formatDate(order.createdAt)}</span>
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>User ID: <strong style={{ color: 'var(--text-primary)' }}>{order.userId}</strong></span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>Deliver to: <strong style={{ color: 'var(--text-primary)' }}>{order.shippingAddress}</strong></span>
                  </div>
                </div>

                {/* Ordered items summary */}
                <div style={{ background: 'rgba(0, 0, 0, 0.1)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Items Summary</div>
                  {order.items && order.items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <span>Product #{item.productId} <span style={{ color: 'var(--text-muted)' }}>x{item.quantity}</span></span>
                      <span style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontWeight: '700', fontSize: '1rem', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <span>Total Amount</span>
                    <span>${order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Status Update Control Section */}
              <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', height: '100%', display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '4px' }}>Update Status</h4>
                
                {updatingId === order.id ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '10px' }}>
                    <RefreshCw className="spinner" size={20} />
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      onClick={() => handleStatusChange(order.id, 'SHIPPED')}
                      disabled={order.status === 'SHIPPED' || order.status === 'DELIVERED'}
                      className="btn btn-secondary w-full"
                      style={{ fontSize: '0.85rem', width: '100%', display: 'flex', gap: '8px', justifyContent: 'center' }}
                    >
                      <Truck size={16} />
                      <span>Mark as Shipped</span>
                    </button>
                    <button
                      onClick={() => handleStatusChange(order.id, 'DELIVERED')}
                      disabled={order.status === 'DELIVERED'}
                      className="btn btn-primary w-full"
                      style={{ fontSize: '0.85rem', width: '100%', display: 'flex', gap: '8px', justifyContent: 'center' }}
                    >
                      <CheckCircle size={16} />
                      <span>Mark as Delivered</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default AdminOrders;
