import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Zap, Shield, Truck } from 'lucide-react';
import { getProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

const features = [
  { icon: Zap, title: 'Lightning Fast', desc: 'Instant page loads with optimized React frontend' },
  { icon: Shield, title: 'Secure Payments', desc: 'JWT-protected checkout with encrypted transactions' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Real-time order tracking from warehouse to door' },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts(0, 8, 'createdAt')
      .then(res => setProducts(res.data.data?.content || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: '999px', padding: '6px 16px', fontSize: '0.8rem', color: 'var(--accent-secondary)', marginBottom: '24px' }}>
            <Zap size={13} /> New arrivals every week
          </div>
          <h1>
            Shop the Future<br />
            <span className="gradient-text">Discover Premium Picks</span>
          </h1>
          <p className="hero-subtitle">
            Explore thousands of curated products with lightning-fast checkout, secure payments, and real-time order tracking.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary btn-lg">
              <ShoppingBag size={18} /> Shop Now
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Create Account <ArrowRight size={18} />
            </Link>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', marginTop: '64px', flexWrap: 'wrap' }}>
            {[['10K+', 'Products'], ['50K+', 'Customers'], ['99%', 'Satisfaction'], ['24/7', 'Support']].map(([v, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{v}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ background: 'var(--bg-secondary)', padding: '60px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card" style={{ padding: '28px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ background: 'rgba(108,99,255,0.1)', borderRadius: '12px', padding: '12px', flexShrink: 0 }}>
                  <Icon size={22} color="var(--accent-secondary)" />
                </div>
                <div>
                  <h4 style={{ marginBottom: '6px' }}>{title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Products</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? <Spinner /> : products.length > 0 ? (
            <div className="products-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="empty-state">
              <ShoppingBag size={48} />
              <h3>No products yet</h3>
              <p>Check back soon for amazing products!</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
