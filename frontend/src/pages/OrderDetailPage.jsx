import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Box, Calendar, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOrder, cancelOrderItem } from '../api/orders';
import { getStatusBadge } from './OrdersPage';
import Spinner from '../components/Spinner';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(() => {
    setLoading(true);
    getOrder(id)
      .then(res => setOrder(res.data.data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleCancelItem = async (itemId) => {
    if (!window.confirm('Remove this product from the order?')) return;
    try {
      await cancelOrderItem(id, itemId);
      toast.success('Product removed from order');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove product');
    }
  };

  if (loading) return <Spinner />;
  if (!order) return null;

  return (
    <div className="page-wrapper">
      <div className="container">
        <Link to="/orders" className="btn btn-ghost btn-sm" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={14} /> Back to Orders
        </Link>

        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1>Order #{order.id}</h1>
            <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} /> {new Date(order.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status:</span>
            {getStatusBadge(order.status)}
            {order.paymentStatus === 'PAID' && <span className="badge badge-success">Paid</span>}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '28px' }}>
          {/* Items */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><Box size={18} /> Order Items</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                    {order.status === 'PENDING' && <th style={{ textAlign: 'center' }}>Remove</th>}
                  </tr>
                </thead>
                <tbody>
                  {order.items.map(item => (
                    <tr key={item.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={item.productImageUrl || `https://picsum.photos/seed/${item.productId}/100`} alt={item.productName} style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                        <Link to={`/products/${item.productId}`} style={{ fontWeight: 500 }}>{item.productName}</Link>
                      </td>
                      <td>₹{Number(item.unitPrice).toLocaleString('en-IN')}</td>
                      <td>{item.quantity}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{Number(item.subtotal).toLocaleString('en-IN')}</td>
                      {order.status === 'PENDING' && (
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => handleCancelItem(item.id)}
                            title="Remove this product from the order"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', padding: '4px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', transition: 'background 0.15s' }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                            onMouseOut={e => e.currentTarget.style.background = 'none'}
                          >
                            <Trash2 size={15} /> Remove
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)' }}>Free</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span className="gradient-text">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={16} /> Shipping Details</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {order.shippingAddress}
              </p>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><CreditCard size={16} /> Payment Method</h3>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500 }}>
                {order.paymentMethod.replace(/_/g, ' ')}
              </p>
            </div>

            {order.orderNote && (
              <div className="card" style={{ padding: '24px', background: 'rgba(245,158,11,0.05)', borderColor: 'rgba(245,158,11,0.2)' }}>
                <h3 style={{ marginBottom: '8px', fontSize: '1rem', color: 'var(--warning)' }}>Order Note</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}>"{order.orderNote}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
