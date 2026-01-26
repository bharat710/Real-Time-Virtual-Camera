import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, UserPlus, UserCheck } from 'lucide-react';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !role) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await register(email, password, role);
      setSuccess('Registration successful! Logging you in...');
      
      // Auto login after successful registration
      setTimeout(async () => {
        try {
          await login(email, password);
          navigate('/');
        } catch (loginErr) {
          navigate('/login');
        }
      }, 1500);

    } catch (err) {
      setError(err.message || 'Registration failed. Email might already be registered.');
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Join CloudMart to start browsing and shopping</p>
        </div>

        {error && (
          <div className="auth-error-banner">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-success-banner">
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <div className="input-with-icon">
              <Mail className="input-icon-left" size={18} />
              <input
                id="email-input"
                type="email"
                className="form-input icon-padding"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon-left" size={18} />
              <input
                id="password-input"
                type="password"
                className="form-input icon-padding"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="role-select">Account Role</label>
            <div className="input-with-icon">
              <UserCheck className="input-icon-left" size={18} />
              <select
                id="role-select"
                className="form-select icon-padding"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={submitting}
              >
                <option value="CUSTOMER">Customer (Browse & Buy)</option>
                <option value="ADMIN">Administrator (Manage Store)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={submitting}
            style={{ marginTop: '10px', width: '100%' }}
          >
            {submitting ? (
              <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in here</Link>
        </div>
      </div>
    </div>
  );
};
export default Register;
