import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProduct } from '../api/products';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    getProduct(id)
      .then(res => setProduct(res.data.data))
      .catch(err => {
        toast.error('Product not found');
        navigate('/products');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!isLoggedIn()) { toast.error('Please login first'); return; }
    try {
      await addItem(product.id, qty);
      toast.success(`${qty}x ${product.name} added to cart`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  if (loading) return <Spinner />;
  if (!product) return null;

  return (
    <div className="page-wrapper">
      <div className="container">
        <Link to="/products" className="btn btn-ghost btn-sm" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={14} /> Back to Products
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '48px' }}>
          {/* Image */}
          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--bg-secondary)', aspectRatio: '4/3' }}>
             <img src={product.imageUrl || `https://picsum.photos/seed/${product.id}/800/600`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          {/* Details */}
          <div>
            {product.category && <span className="badge badge-primary" style={{ marginBottom: '12px' }}>{product.category}</span>}
            <h1 style={{ fontSize: '2.2rem', marginBottom: '12px' }}>{product.name}</h1>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', marginBottom: '24px' }}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </div>
            
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '32px' }}>
              {product.description || 'No description available for this product.'}
            </p>

            <div className="divider" />

            <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <ShieldCheck size={18} color="var(--success)" /> Genuine Product
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <Truck size={18} color="var(--info)" /> Fast Delivery
              </div>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                <span style={{ fontWeight: 600, color: product.stockQuantity > 0 ? 'var(--success)' : 'var(--error)' }}>
                  {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
                </span>
              </div>

              {product.stockQuantity > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Quantity:</span>
                  <div className="qty-control">
                    <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>-</button>
                    <span className="qty-value">{qty}</span>
                    <button className="qty-btn" onClick={() => setQty(q => Math.min(product.stockQuantity, q + 1))}>+</button>
                  </div>
                </div>
              )}

              <button 
                className="btn btn-primary btn-full btn-lg" 
                disabled={product.stockQuantity === 0}
                onClick={handleAddToCart}
              >
                <ShoppingCart size={18} /> {product.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
