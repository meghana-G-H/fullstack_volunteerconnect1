import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from '../api';

export default function Login({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await API.post('/auth/login', formData);
      onLogin(data.user, data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vc-container">
      <div className="vc-form-card">
        <h2>Login - Volunteer Connect</h2>
        {successMessage && <div className="vc-alert-success">{successMessage}</div>}
        {error && <div className="vc-alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="vc-form">
          <div className="vc-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="vc-input"
              placeholder="you@example.com"
              value={formData.email}
              required
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div className="vc-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="vc-input"
              placeholder="Password"
              value={formData.password}
              required
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>
          <button type="submit" className="vc-btn" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="vc-muted" style={{ marginTop: '14px', fontSize: '0.9rem' }}>
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
