import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Package, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logoutUser, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">⚡ ShopVibe</Link>

        <div className={`navbar-links ${menuOpen ? 'mobile-open' : ''}`}>
          <NavLink to="/products" className="nav-link" onClick={() => setMenuOpen(false)}>
            <Package size={16} /><span>Products</span>
          </NavLink>

          {user ? (
            <>
              <NavLink to="/cart" className="nav-link nav-link-cart" onClick={() => setMenuOpen(false)}>
                <ShoppingCart size={16} /><span>Cart</span>
                {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
              </NavLink>
              <NavLink to="/orders" className="nav-link" onClick={() => setMenuOpen(false)}>
                <Package size={16} /><span>Orders</span>
              </NavLink>
              {isAdmin() && (
                <NavLink to="/admin/products" className="nav-link" onClick={() => setMenuOpen(false)}>
                  <LayoutDashboard size={16} /><span>Admin</span>
                </NavLink>
              )}
              <NavLink to="/profile" className="nav-link" onClick={() => setMenuOpen(false)}>
                <User size={16} /><span>{user.firstName}</span>
              </NavLink>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={15} /><span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>Login</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>

        <button className="btn btn-ghost btn-sm mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'none' }}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </nav>
  );
}
