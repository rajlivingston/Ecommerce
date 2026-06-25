import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Clock, CheckCircle, Truck, XCircle, Ban } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyOrders, cancelOrder } from '../api/orders';
import Spinner from '../components/Spinner';

const getStatusBadge = (status) => {
  switch (status) {
    case 'PENDING': return <span className="badge badge-warning"><Clock size={10} style={{ marginRight: '4px' }} /> Pending</span>;
    case 'CONFIRMED': return <span className="badge badge-info"><CheckCircle size={10} style={{ marginRight: '4px' }} /> Confirmed</span>;
    case 'PROCESSING': return <span className="badge badge-info"><Package size={10} style={{ marginRight: '4px' }} /> Processing</span>;
    case 'SHIPPED': return <span className="badge badge-primary"><Truck size={10} style={{ marginRight: '4px' }} /> Shipped</span>;
    case 'DELIVERED': return <span className="badge badge-success"><CheckCircle size={10} style={{ marginRight: '4px' }} /> Delivered</span>;
    case 'CANCELLED': return <span className="badge badge-error"><XCircle size={10} style={{ marginRight: '4px' }} /> Cancelled</span>;
    default: return <span className="badge">{status}</span>;
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    getMyOrders()
      .then(res => setOrders(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled successfully');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  if (loading) return <Spinner />;

  if (orders.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <div className="empty-state" style={{ marginTop: '40px' }}>
            <Package size={64} />
            <h2 style={{ marginTop: '20px', marginBottom: '12px' }}>No orders yet</h2>
            <p style={{ marginBottom: '24px' }}>When you place orders, they will appear here.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>My Orders</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track and manage your past orders</p>
        </div>

        <div style={{ display: 'grid', gap: '20px' }}>
          {orders.map(order => (
            <div key={order.id} className="card order-card">
              <div className="order-header">
                <div>
                  <div className="order-id">Order #{order.id}</div>
                  <div className="order-date">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                {getStatusBadge(order.status)}
              </div>
              
              <div className="order-items-preview">
                {order.items.slice(0, 5).map(item => (
                  <img key={item.id} src={item.productImageUrl || `https://picsum.photos/seed/${item.productId}/100`} alt={item.productName} className="order-item-thumb" title={`${item.quantity}x ${item.productName}`} />
                ))}
                {order.items.length > 5 && (
                  <div style={{ width: '50px', height: '50px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    +{order.items.length - 5}
                  </div>
                )}
              </div>

              <div className="order-footer">
                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginRight: '8px' }}>Total Amount:</span>
                  <span className="order-total gradient-text">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {order.status === 'PENDING' && (
                    <button onClick={() => handleCancelOrder(order.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--error)', borderColor: 'var(--error)' }}>
                      <Ban size={14} /> Cancel
                    </button>
                  )}
                  <Link to={`/orders/${order.id}`} className="btn btn-ghost btn-sm">
                    View Details <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { getStatusBadge };
