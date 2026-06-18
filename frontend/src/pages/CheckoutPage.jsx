import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../api/orders';

export default function CheckoutPage() {
  const { cart, totalAmount, totalItems, emptyCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [form, setForm] = useState({
    shippingAddress: user?.address || '',
    paymentMethod: 'CREDIT_CARD',
    orderNote: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shippingAddress) {
      toast.error('Shipping address is required');
      return;
    }

    setLoading(true);
    try {
      await placeOrder(form);
      await emptyCart(); // optimistically clear local cart state
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) return null;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>Checkout</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Complete your order securely</p>
        </div>

        <form onSubmit={handleSubmit} className="checkout-grid">
          {/* Form Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="card" style={{ padding: '32px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '28px', height: '28px', borderRadius: '14px', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>1</span>
                Shipping Address
              </h3>
              <div className="form-group">
                <textarea 
                  className="form-input" 
                  name="shippingAddress" 
                  value={form.shippingAddress} 
                  onChange={handleChange} 
                  rows="3" 
                  placeholder="Enter your full delivery address"
                  required
                />
              </div>
            </div>

            <div className="card" style={{ padding: '32px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '28px', height: '28px', borderRadius: '14px', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>2</span>
                Payment Method
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                {['CREDIT_CARD', 'PAYPAL', 'UPI', 'CASH_ON_DELIVERY'].map(method => (
                  <label 
                    key={method} 
                    style={{ 
                      padding: '16px', 
                      border: `1px solid ${form.paymentMethod === method ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      background: form.paymentMethod === method ? 'rgba(108,99,255,0.05)' : 'var(--bg-input)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      transition: 'var(--transition)'
                    }}
                  >
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value={method} 
                      checked={form.paymentMethod === method} 
                      onChange={handleChange} 
                      style={{ accentColor: 'var(--accent-primary)' }}
                    />
                    <span style={{ fontSize: '0.9rem', fontWeight: form.paymentMethod === method ? 600 : 400 }}>
                      {method.replace(/_/g, ' ')}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: '32px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '28px', height: '28px', borderRadius: '14px', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>3</span>
                Order Notes (Optional)
              </h3>
              <div className="form-group">
                <textarea 
                  className="form-input" 
                  name="orderNote" 
                  value={form.orderNote} 
                  onChange={handleChange} 
                  rows="2" 
                  placeholder="Notes about your order, e.g. special notes for delivery."
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="order-summary-card">
              <h3 style={{ marginBottom: '20px' }}>Your Order</h3>
              
              <div style={{ maxHeight: '250px', overflowY: 'auto', marginBottom: '20px', paddingRight: '8px' }}>
                {cart.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{item.quantity}x</span>
                      <span>{item.productName}</span>
                    </div>
                    <span>₹{Number(item.subtotal).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="divider" style={{ margin: '16px 0' }} />

              <div className="summary-row">
                <span>Subtotal ({totalItems} items)</span>
                <span>₹{Number(totalAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)' }}>Free</span>
              </div>
              <div className="summary-row total">
                <span>Total to Pay</span>
                <span className="gradient-text">₹{Number(totalAmount).toLocaleString('en-IN')}</span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.8rem', justifyContent: 'center', marginTop: '16px', marginBottom: '24px' }}>
                <ShieldCheck size={16} /> 100% Secure Checkout
              </div>

              <button 
                type="submit"
                className="btn btn-primary btn-full btn-lg" 
                disabled={loading}
              >
                <CheckCircle size={18} /> {loading ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
