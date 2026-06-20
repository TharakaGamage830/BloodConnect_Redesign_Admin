import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Eye, EyeOff, Mail, Lock, Droplets, LogIn, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';
import { useUser } from "../../context/UserContext";
import './Login.css';
import { validateField } from '../../utils/validation';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [focusedInput, setFocusedInput] = useState(null);
  
  const navigate = useNavigate();
  const { login, setUser } = useUser();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const containerRef = useRef(null);
  const mouseTimeoutRef = useRef(null);

  // Handle Google OAuth redirect parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const role = params.get('role');
    const name = params.get('name');
    const email = params.get('email');
    const id = params.get('id');
    const isApproved = params.get('isApproved') === 'true';
    const oauthError = params.get('error');

    if (token) {
      const userData = {
        role: role || 'donor',
        email: email || '',
        token,
        name: name || 'User',
        _id: id || '',
        isApproved
      };
      
      setUser(userData);
      login(userData);
      navigate("/dashboard", { replace: true });
    } else if (oauthError === 'oauth_failed') {
      setError('Google authentication failed. Please try again.');
    }
  }, [navigate, login, setUser]);

  const handleGoogleLogin = () => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    const oauthUrl = apiBaseUrl.endsWith('/api') 
      ? `${apiBaseUrl}/auth/google` 
      : `${apiBaseUrl}/google`;
    window.location.href = oauthUrl;
  };

  // Debounced mouse tracking
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isMobile || !containerRef.current) return;

      if (mouseTimeoutRef.current) clearTimeout(mouseTimeoutRef.current);
      
      mouseTimeoutRef.current = setTimeout(() => {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100
        });
      }, 16); // ~60fps
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseTimeoutRef.current) clearTimeout(mouseTimeoutRef.current);
    };
  }, [isMobile]);

  // System theme detection (run once)
  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation using the reusable utility
    const emailError = validateField('email', formData.email);
    if (emailError) {
      setError(emailError);
      return;
    }
    
    const passwordError = validateField('password', formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Use authService instead of direct fetch
      const response = await authService.login({
        email: formData.email,
        password: formData.password
      });

      if (response && response.token) {
        // Update user context and localStorage with response data
        // Ensure all fields match what UserContext expects
        const userData = {
          role: response.role || '',
          email: response.email || formData.email,
          token: response.token,
          name: response.name || response.email?.split('@')[0] || 'User', 
          _id: response._id || '',
          isApproved: response.isApproved || false
        };
        
        setUser(userData);
        login(userData);
        
        // Navigate after state update
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 
                      err.message || 
                      'An error occurred. Please try again.';
      setError(errorMsg);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="login-container"
    >
      {/* Back to Home Button */}
      <button 
        onClick={() => navigate('/')} 
        className="back-home-btn"
        type="button"
      >
        <ArrowLeft size={16} />
        <span>Back to Home</span>
      </button>

      {/* Animated background */}
      <div 
        className="mouse-gradient"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(239, 68, 68, 0.05) 0%, transparent 50%)`
        }}
      />
      
      {/* Floating blood drops */}
      <div className="floating-drops">
        {[...Array(6)].map((_, i) => (
          <Droplets
            key={i}
            className="floating-drop"
            style={{
              left: `${(i * 20) % 100}%`,
              top: `${(i * 30) % 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + i}s`,
            }}
          />
        ))}
      </div>

      {/* Login Card */}
      <div className="login-card-wrapper">
        <div className="login-card">
          
          {/* Header */}
          <div className="login-header">
            <div className="login-header-content">
              <div className="logo-container">
                <Droplets className="logo-icon" />
              </div>
              <h1 className="login-title">Welcome Back</h1>
              <p className="login-subtitle">Sign in to continue to BloodConnect</p>
            </div>
          </div>

          {/* Form */}
          <div className="login-form-container">
            {error && (
              <div className="error-message" role="alert">
                <AlertCircle className="error-icon" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email Input */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email Address</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                    autoComplete="email"
                    required
                    className={`form-input ${focusedInput === 'email' ? 'focused' : ''}`}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="form-group">
                <label htmlFor="password" className="form-label">Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                    autoComplete="current-password"
                    required
                    className={`form-input ${focusedInput === 'password' ? 'focused' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="forgot-password-container">
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="forgot-password-btn"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="login-button"
              >
                {loading ? (
                  <>
                    <div className="spinner" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="button-icon" />
                    <span>Sign In</span>
                    <ArrowRight className="arrow-icon" />
                  </>
                )}
              </button>
            </form>

            <div className="oauth-divider">
              <span>or sign in with</span>
            </div>

            <button 
              type="button" 
              onClick={handleGoogleLogin} 
              className="google-sso-btn"
            >
              <svg viewBox="0 0 48 48" width="18" height="18" className="google-icon-svg">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.5 24c0-1.55-.15-3.24-.47-4.77H24v9.03h12.75c-.55 2.87-2.22 5.37-4.72 7.04l7.31 5.66C43.6 36.88 46.5 31.02 46.5 24z"/>
                <path fill="#FBBC05" d="M10.54 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.98-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.3-5.66c-2.03 1.36-4.63 2.17-8.59 2.17-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              <span>Sign in with Google</span>
            </button>

            {/* Divider */}
            <div className="divider">
              <span>Quick Access</span>
            </div>

            {/* Quick Links */}
            <div className="quick-links">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="quick-link-btn"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => navigate('/recipientregister')}
                className="quick-link-btn"
              >
                Need Blood?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;