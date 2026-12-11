import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'volunteer' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post('/auth/register', formData);
      navigate('/login', {
        state: { message: 'Registration successful! Please log in.' },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vc-container">
      <div className="vc-form-card">
        <h2>Create Account - Volunteer Connect</h2>
        {error && <div className="vc-alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="vc-form">
          <div className="vc-field">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              className="vc-input"
              placeholder="Full Name"
              value={formData.name}
              required
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="vc-field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              className="vc-input"
              placeholder="you@example.com"
              value={formData.email}
              required
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div className="vc-field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              className="vc-input"
              placeholder="Password"
              value={formData.password}
              required
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>
          <div className="vc-field">
            <label htmlFor="register-role">Role</label>
            <select
              id="register-role"
              className="vc-input"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="volunteer">Volunteer</option>
              <option value="organizer">Event Organizer</option>
            </select>
          </div>
          <button type="submit" className="vc-btn" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="vc-muted" style={{ marginTop: '14px', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
