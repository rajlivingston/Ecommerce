import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound, Lock, Eye, EyeOff, ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPassword, verifyOtp, resetPassword } from '../api/auth';

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepBar({ current }) {
  const steps = ['Email', 'Verify OTP', 'New Password'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '28px', gap: 0 }}>
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '34px', height: '34px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 700,
                background: done ? 'var(--primary)' : active
                  ? 'linear-gradient(135deg, var(--primary), #4f46e5)'
                  : 'var(--surface-2)',
                color: done || active ? '#fff' : 'var(--text-muted)',
                border: active ? '2px solid var(--primary-light)' : '2px solid transparent',
                boxShadow: active ? '0 0 12px rgba(124,58,237,0.4)' : 'none',
                transition: 'all 0.3s ease',
              }}>
                {done ? <CheckCircle2 size={16} /> : idx}
              </div>
              <span style={{
                fontSize: '11px', fontWeight: active ? 600 : 400,
                color: active ? 'var(--primary-light)' : done ? 'var(--text-muted)' : 'var(--text-muted)',
                whiteSpace: 'nowrap',
              }}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                height: '2px', width: '48px', marginBottom: '18px',
                background: done
                  ? 'var(--primary)'
                  : 'var(--surface-2)',
                transition: 'background 0.4s ease',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Step 1: Enter Email ──────────────────────────────────────────────────────
function Step1({ onNext }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword({ email });
      toast.success('OTP sent! Check your inbox.');
      onNext(email);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 16px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))',
          border: '2px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Mail size={28} color="var(--primary-light)" />
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
          Enter your registered email address and we'll send you a 6-digit OTP.
        </p>
      </div>

      <div className="form-group">
        <label className="form-label">Email Address</label>
        <div style={{ position: 'relative' }}>
          <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: '42px' }}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
        <Mail size={16} />
        {loading ? 'Sending OTP…' : 'Send OTP'}
      </button>
    </form>
  );
}

// ─── Step 2: Enter OTP ────────────────────────────────────────────────────────
function Step2({ email, onNext, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const refs = useRef([]);

  // Countdown for resend button
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return; // digits only
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) refs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...otp];
    text.split('').forEach((ch, i) => { next[i] = ch; });
    setOtp(next);
    const focusIdx = Math.min(text.length, 5);
    refs.current[focusIdx]?.focus();
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await forgotPassword({ email });
      toast.success('New OTP sent to your email!');
      setOtp(['', '', '', '', '', '']);
      setCountdown(60);
      refs.current[0]?.focus();
    } catch (err) {
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpStr = otp.join('');
    if (otpStr.length < 6) { toast.error('Please enter all 6 digits.'); return; }
    setLoading(true);
    try {
      await verifyOtp({ email, otp: otpStr });
      toast.success('OTP verified!');
      onNext(otpStr);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP.');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 16px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))',
          border: '2px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <KeyRound size={28} color="var(--primary-light)" />
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0, lineHeight: 1.6 }}>
          We sent a 6-digit code to <br />
          <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>
        </p>
      </div>

      {/* 6-digit OTP boxes */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '24px' }}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => refs.current[i] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={i === 0 ? handlePaste : undefined}
            style={{
              width: '46px', height: '56px',
              textAlign: 'center', fontSize: '22px', fontWeight: 700,
              fontFamily: 'monospace',
              background: digit ? 'rgba(124,58,237,0.15)' : 'var(--surface-2)',
              border: digit ? '2px solid var(--primary)' : '2px solid var(--border)',
              borderRadius: '12px', color: 'var(--text-primary)',
              outline: 'none', transition: 'all 0.2s ease',
              cursor: 'text',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--primary)'}
            onBlur={e => e.target.style.borderColor = digit ? 'var(--primary)' : 'var(--border)'}
          />
        ))}
      </div>

      {/* Resend */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        {countdown > 0 ? (
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Resend OTP in <strong style={{ color: 'var(--primary-light)' }}>{countdown}s</strong>
          </span>
        ) : (
          <button type="button" onClick={handleResend} disabled={resending}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-light)', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={13} className={resending ? 'spin' : ''} />
            {resending ? 'Resending…' : 'Resend OTP'}
          </button>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-full" disabled={loading || otp.join('').length < 6}>
        <CheckCircle2 size={16} />
        {loading ? 'Verifying…' : 'Verify OTP'}
      </button>

      <button type="button" onClick={onBack}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '13px', width: '100%', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <ArrowLeft size={14} /> Use a different email
      </button>
    </form>
  );
}

// ─── Step 3: New Password ─────────────────────────────────────────────────────
function Step3({ email, otp, onSuccess }) {
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const strength = () => {
    const p = form.newPassword;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#10b981', '#7c3aed'];
  const s = strength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await resetPassword({ email, otp, newPassword: form.newPassword });
      toast.success('Password reset successfully!');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 16px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))',
          border: '2px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Lock size={28} color="var(--primary-light)" />
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
          Create a strong new password for your account.
        </p>
      </div>

      {/* New Password */}
      <div className="form-group">
        <label className="form-label">New Password</label>
        <div style={{ position: 'relative' }}>
          <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: '42px', paddingRight: '42px' }}
            type={showPass ? 'text' : 'password'}
            name="newPassword"
            placeholder="Min 6 characters"
            value={form.newPassword}
            onChange={handleChange}
            required
          />
          <button type="button" onClick={() => setShowPass(!showPass)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)' }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {/* Strength meter */}
        {form.newPassword && (
          <div style={{ marginTop: '8px' }}>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
              {[1, 2, 3, 4].map(n => (
                <div key={n} style={{
                  flex: 1, height: '3px', borderRadius: '2px',
                  background: n <= s ? strengthColor[s] : 'var(--surface-2)',
                  transition: 'background 0.3s ease',
                }} />
              ))}
            </div>
            <span style={{ fontSize: '11px', color: strengthColor[s], fontWeight: 600 }}>
              {strengthLabel[s]}
            </span>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div className="form-group">
        <label className="form-label">Confirm Password</label>
        <div style={{ position: 'relative' }}>
          <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{
              paddingLeft: '42px', paddingRight: '42px',
              borderColor: form.confirmPassword
                ? (form.confirmPassword === form.newPassword ? 'var(--success, #10b981)' : '#ef4444')
                : undefined,
            }}
            type={showConfirm ? 'text' : 'password'}
            name="confirmPassword"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
          <button type="button" onClick={() => setShowConfirm(!showConfirm)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)' }}>
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {form.confirmPassword && form.confirmPassword !== form.newPassword && (
          <span style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
            Passwords do not match
          </span>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
        <Lock size={16} />
        {loading ? 'Resetting…' : 'Reset Password'}
      </button>
    </form>
  );
}

// ─── Success Screen ───────────────────────────────────────────────────────────
function SuccessScreen() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => navigate('/login'), 3000);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div style={{ textAlign: 'center', padding: '16px 0' }}>
      <div style={{
        width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 20px',
        background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.2))',
        border: '2px solid rgba(16,185,129,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'scaleIn 0.4s ease',
      }}>
        <CheckCircle2 size={40} color="#10b981" />
      </div>
      <h2 style={{ color: 'var(--text-primary)', margin: '0 0 8px', fontSize: '22px' }}>Password Reset!</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: '0 0 24px' }}>
        Your password has been updated successfully.<br />Redirecting to login…
      </p>
      <Link to="/login" className="btn btn-primary btn-full">
        Go to Login
      </Link>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [done, setDone] = useState(false);

  const titles = ['Forgot Password', 'Verify OTP', 'New Password'];

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">
          <span style={{ fontSize: '2.5rem' }}>⚡</span>
        </div>

        {!done ? (
          <>
            <h1 className="auth-title">{titles[step - 1]}</h1>
            <p className="auth-subtitle" style={{ marginBottom: '8px' }}>
              {step === 1 && 'Reset your ShopVibe password'}
              {step === 2 && 'Enter the code we sent you'}
              {step === 3 && 'Choose a new secure password'}
            </p>

            <StepBar current={step} />

            {step === 1 && (
              <Step1 onNext={(e) => { setEmail(e); setStep(2); }} />
            )}
            {step === 2 && (
              <Step2
                email={email}
                onNext={(o) => { setOtpValue(o); setStep(3); }}
                onBack={() => setStep(1)}
              />
            )}
            {step === 3 && (
              <Step3
                email={email}
                otp={otpValue}
                onSuccess={() => setDone(true)}
              />
            )}
          </>
        ) : (
          <SuccessScreen />
        )}

        {!done && (
          <div className="auth-footer" style={{ marginTop: '20px' }}>
            Remember your password? <Link to="/login">Sign In</Link>
          </div>
        )}
      </div>
    </div>
  );
}
