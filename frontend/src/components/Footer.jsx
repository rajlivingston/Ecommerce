import { Link } from 'react-router-dom';
import { Globe, MessageCircle, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-light)',
      padding: '48px 0 24px',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginBottom: '36px' }}>
          <div>
            <div className="navbar-logo" style={{ fontSize: '1.3rem', marginBottom: '12px' }}>⚡ ShopVibe</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Premium ecommerce experience with the best products at your fingertips.
            </p>
          </div>
          <div>
            <h4 style={{ marginBottom: '14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Shop</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Products', 'Categories', 'New Arrivals', 'Best Sellers'].map(l => (
                <li key={l}><Link to="/products" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent-secondary)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 style={{ marginBottom: '14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Account</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[['Profile', '/profile'], ['Orders', '/orders'], ['Cart', '/cart']].map(([l, to]) => (
                <li key={l}><Link to={to} style={{ color: 'var(--text-muted)', fontSize: '0.85rem', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent-secondary)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 style={{ marginBottom: '14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Connect</h4>
            <div style={{ display: 'flex', gap: '12px' }}>
              {[Globe, MessageCircle, Mail].map((Icon, i) => (
                <button key={i} className="btn btn-ghost btn-sm" style={{ width: '36px', height: '36px', padding: 0 }}>
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="divider" />
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          © {new Date().getFullYear()} ShopVibe. Built with Spring Boot & React.
        </p>
      </div>
    </footer>
  );
}
