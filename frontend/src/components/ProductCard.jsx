import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isLoggedIn } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isLoggedIn()) { toast.error('Please login to add to cart'); return; }
    try {
      await addItem(product.id, 1);
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  return (
    <div className="card card-hover product-card">
      <Link to={`/products/${product.id}`} className="product-card-img">
        <img
          src={product.imageUrl || `https://picsum.photos/seed/${product.id}/400/300`}
          alt={product.name}
          onError={(e) => { e.target.src = `https://picsum.photos/seed/${product.id + 100}/400/300`; }}
        />
      </Link>
      <div className="product-card-body">
        {product.category && <span className="product-category">{product.category}</span>}
        <Link to={`/products/${product.id}`}>
          <h4 className="product-name">{product.name}</h4>
        </Link>
        {product.description && (
          <p className="product-desc">{product.description.slice(0, 80)}{product.description.length > 80 ? '…' : ''}</p>
        )}
        <div className="product-footer">
          <span className="product-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          <span className="product-stock">{product.stockQuantity > 0 ? `${product.stockQuantity} left` : 'Out of stock'}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={handleAddToCart}
            disabled={product.stockQuantity === 0}
          >
            <ShoppingCart size={14} /> Add to Cart
          </button>
          <Link to={`/products/${product.id}`} className="btn btn-ghost btn-sm">
            <Eye size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
