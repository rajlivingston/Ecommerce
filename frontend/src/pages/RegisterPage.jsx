import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, Eye, EyeOff, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { register } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', address: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const { loadCart } = useCart();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await register(form);
      const { token, ...user } = res.data.data;
      loginUser(token, user);
      await loadCart();
      toast.success(`Welcome to ShopVibe, ${user.firstName}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type, icon, placeholder, opts = {}) => (
    <div className="form-group" key={name}>
      <label className="form-label">{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>{icon}</span>
        <input className="form-input" style={{ paddingLeft: '42px', ...(name === 'password' ? { paddingRight: '42px' } : {}) }}
          type={name === 'password' ? (showPass ? 'text' : 'password') : type}
          name={name} placeholder={placeholder} value={form[name]} onChange={handleChange} {...opts} />
        {name === 'password' && (
          <button type="button" onClick={() => setShowPass(!showPass)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)' }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <div className="auth-logo"><span style={{ fontSize: '2.5rem' }}>⚡</span></div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join ShopVibe and start shopping</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {field('firstName', 'First Name', 'text', <User size={16} />, 'John', { required: true })}
            {field('lastName', 'Last Name', 'text', <User size={16} />, 'Doe', { required: true })}
          </div>
          {field('email', 'Email Address', 'email', <Mail size={16} />, 'you@example.com', { required: true })}
          {field('password', 'Password', 'password', <Lock size={16} />, 'Min. 6 characters', { required: true })}
          {field('phone', 'Phone (Optional)', 'tel', <Phone size={16} />, '+91 9876543210')}
          {field('address', 'Address (Optional)', 'text', <MapPin size={16} />, 'Your delivery address')}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            <UserPlus size={16} /> {loading ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
