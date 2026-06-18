import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Edit2, Save, X, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProfile, updateProfile } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', address: '' });

  useEffect(() => {
    getProfile().then(res => {
      const u = res.data.data;
      setUser(u);
      setForm({ firstName: u.firstName, lastName: u.lastName, phone: u.phone || '', address: u.address || '' });
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await updateProfile(form);
      setUser(res.data.data);
      localStorage.setItem('user', JSON.stringify(res.data.data));
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const initials = user ? `${user.firstName?.[0]}${user.lastName?.[0]}`.toUpperCase() : '?';

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>My Profile</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your account details</p>
        </div>

        <div className="profile-grid">
          {/* Sidebar */}
          <div className="card" style={{ padding: '32px', textAlign: 'center', height: 'fit-content' }}>
            <div className="profile-avatar">{initials}</div>
            <h3 style={{ marginBottom: '4px' }}>{user?.firstName} {user?.lastName}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>{user?.email}</p>
            <span className={`badge ${user?.role === 'ADMIN' ? 'badge-primary' : 'badge-success'}`}>
              <Shield size={11} style={{ marginRight: '4px' }} />{user?.role}
            </span>
            {!editing && (
              <button className="btn btn-secondary btn-full" style={{ marginTop: '20px' }} onClick={() => setEditing(true)}>
                <Edit2 size={15} /> Edit Profile
              </button>
            )}
          </div>

          {/* Details */}
          <div className="card" style={{ padding: '32px' }}>
            <h3 style={{ marginBottom: '24px' }}>Account Information</h3>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label"><User size={12} style={{ marginRight: '4px' }} />First Name</label>
                  {editing
                    ? <input className="form-input" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
                    : <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{user?.firstName}</div>
                  }
                </div>
                <div className="form-group">
                  <label className="form-label"><User size={12} style={{ marginRight: '4px' }} />Last Name</label>
                  {editing
                    ? <input className="form-input" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
                    : <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{user?.lastName}</div>
                  }
                </div>
              </div>

              <div className="form-group">
                <label className="form-label"><Mail size={12} style={{ marginRight: '4px' }} />Email Address</label>
                <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>

              <div className="form-group">
                <label className="form-label"><Phone size={12} style={{ marginRight: '4px' }} />Phone Number</label>
                {editing
                  ? <input className="form-input" value={form.phone} placeholder="+91 9876543210" onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                  : <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{user?.phone || <span style={{ color: 'var(--text-muted)' }}>Not provided</span>}</div>
                }
              </div>

              <div className="form-group">
                <label className="form-label"><MapPin size={12} style={{ marginRight: '4px' }} />Delivery Address</label>
                {editing
                  ? <input className="form-input" value={form.address} placeholder="Your full delivery address" onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                  : <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{user?.address || <span style={{ color: 'var(--text-muted)' }}>Not provided</span>}</div>
                }
              </div>

              {editing && (
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button className="btn btn-ghost" onClick={() => setEditing(false)}><X size={15} /> Cancel</button>
                  <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                    <Save size={15} /> {loading ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
