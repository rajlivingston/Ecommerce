import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';

export default function CartPage() {
  const { cart, loading, updateItem, removeItem, emptyCart, totalItems, totalAmount } = useCart();
  const navigate = useNavigate();

  const handleUpdateQty = async (itemId, currentQty, change) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    try {
      await updateItem(itemId, newQty);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
      toast.success('Item removed');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to empty your cart?')) {
      try {
        await emptyCart();
        toast.success('Cart cleared');
      } catch (err) {
        toast.error('Failed to clear cart');
      }
    }
  };

  if (loading && !cart) return <Spinner />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <div className="empty-state" style={{ marginTop: '40px' }}>
            <ShoppingBag size={64} />
            <h2 style={{ marginTop: '20px', marginBottom: '12px' }}>Your cart is empty</h2>
            <p style={{ marginBottom: '24px' }}>Looks like you haven't added anything to your cart yet.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1>Shopping Cart</h1>
            <p style={{ color: 'var(--text-secondary)' }}>You have {totalItems} items in your cart</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleClear}>
            <Trash2 size={14} /> Empty Cart
          </button>
        </div>

        <div className="checkout-grid">
          {/* Cart Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cart.items.map(item => (
              <div key={item.id} className="card cart-item">
                <img src={item.productImageUrl || `https://picsum.photos/seed/${item.productId}/100`} alt={item.productName} className="cart-item-img" />
                <div className="cart-item-info">
                  <Link to={`/products/${item.productId}`} className="cart-item-name" style={{ display: 'block' }}>{item.productName}</Link>
                  <div className="cart-item-price">₹{Number(item.unitPrice).toLocaleString('en-IN')}</div>
                </div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => handleUpdateQty(item.id, item.quantity, -1)}>-</button>
                  <span className="qty-value">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => handleUpdateQty(item.id, item.quantity, 1)}>+</button>
                </div>
                <div style={{ fontWeight: 600, minWidth: '80px', textAlign: 'right' }}>
                  ₹{Number(item.subtotal).toLocaleString('en-IN')}
                </div>
                <button className="btn btn-ghost" style={{ padding: '8px', color: 'var(--error)' }} onClick={() => handleRemove(item.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <div className="order-summary-card">
              <h3 style={{ marginBottom: '20px' }}>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal ({totalItems} items)</span>
                <span>₹{Number(totalAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)' }}>Free</span>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span className="gradient-text">₹{Number(totalAmount).toLocaleString('en-IN')}</span>
              </div>
              
              <button 
                className="btn btn-primary btn-full btn-lg" 
                style={{ marginTop: '24px' }}
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
              <Link to="/products" className="btn btn-ghost btn-full" style={{ marginTop: '12px' }}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
