import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { STUDIO_INFO } from '../data/salonData';
import { signInAdmin } from '../services/bookingService';

export default function AdminLogin({ initialError = '', onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const session = await signInAdmin(email, password);
      onSuccess(session);
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please verify your admin credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card">
        <Link to="/" className="admin-back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to {STUDIO_INFO.shortName}</span>
        </Link>

        <div className="admin-auth-header">
          <span className="navbar__monogram admin-auth-monogram" aria-hidden="true">
            GG
          </span>
          <span className="eyebrow">
            <ShieldCheck size={14} aria-hidden="true" /> Authorized Staff Only
          </span>
          <h1 className="admin-auth-title">Admin Studio Login</h1>
          <p className="admin-auth-subtitle">
            Sign in with your Supabase administrator account to manage appointments.
          </p>
        </div>

        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="admin-email">
              <Mail size={14} aria-hidden="true" /> Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              disabled={isSubmitting}
              placeholder="admin@glamourglowstudio.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">
              <Lock size={14} aria-hidden="true" /> Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              disabled={isSubmitting}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {error && (
            <div className="booking-alert" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary admin-login-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 size={17} className="btn-spinner" aria-hidden="true" />
                <span>Verifying Access...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={17} aria-hidden="true" />
                <span>Sign In to Dashboard</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
