import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate(from, { replace: true });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <div className="brand-icon">SD</div>
              <span className="brand-text">Student Dialogue</span>
            </div>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">
              Sign in to your account to continue the conversation
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" className="checkbox" />
                <span className="checkbox-text">Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full"
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="demo-accounts">
            <h3 className="demo-title">Demo Accounts</h3>
            <p className="demo-subtitle">Try the platform with these sample accounts:</p>
            <div className="demo-buttons">
              <button
                type="button"
                onClick={() => setFormData({ email: 'admin@studentdialogue.com', password: 'Admin123!' })}
                className="btn btn-outline btn-sm"
              >
                Admin Demo
              </button>
              <button
                type="button"
                onClick={() => setFormData({ email: 'alice@example.com', password: 'Password123!' })}
                className="btn btn-outline btn-sm"
              >
                User Demo
              </button>
            </div>
          </div>

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">
                Sign up here
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-info">
          <div className="info-content">
            <h2 className="info-title">Join the Discussion</h2>
            <p className="info-description">
              Connect with students and educators from around the world. 
              Engage in meaningful debates and develop your critical thinking skills.
            </p>
            <div className="info-features">
              <div className="info-feature">
                <div className="feature-icon">🎯</div>
                <div className="feature-text">
                  <h4>Structured Debates</h4>
                  <p>Participate in organized discussions with clear rules and formats</p>
                </div>
              </div>
              <div className="info-feature">
                <div className="feature-icon">🏆</div>
                <div className="feature-text">
                  <h4>Build Reputation</h4>
                  <p>Earn points and badges as you contribute quality arguments</p>
                </div>
              </div>
              <div className="info-feature">
                <div className="feature-icon">🛡️</div>
                <div className="feature-text">
                  <h4>Safe Environment</h4>
                  <p>Moderated discussions ensure respectful and productive conversations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;