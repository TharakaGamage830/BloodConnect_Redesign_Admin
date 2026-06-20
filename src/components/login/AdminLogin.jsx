import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Eye, EyeOff, Mail, Lock, Droplets, LogIn, ArrowRight, AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useUser } from "../../context/UserContext";
import './Login.css';
import { validateField } from '../../utils/validation';

const AdminLogin = () => {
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
      }, 16);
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
      const response = await authService.login({
        email: formData.email,
        password: formData.password
      });

      // Role authorization restriction
      if (response && response.token) {
        if (response.role !== 'admin') {
          // Log out immediately to prevent session creation for non-admin
          authService.logout();
          setError('Access denied. This portal is restricted to administrators only.');
          setLoading(false);
          return;
        }

        const userData = {
          role: response.role || '',
          email: response.email || formData.email,
          token: response.token,
          name: response.name || response.email?.split('@')[0] || 'Admin', 
          _id: response._id || '',
          isApproved: response.isApproved || false
        };
        
        setUser(userData);
        login(userData);
        
        navigate("/admin/dashboard", { replace: true });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 
                      err.message || 
                      'An error occurred. Please try again.';
      setError(errorMsg);
      console.error('Admin Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="login-container"
    >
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
          background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(31, 41, 55, 0.1) 0%, transparent 50%)`
        }}
      />
      
      {/* Floating security/admin drops */}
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
              color: 'rgba(31, 41, 55, 0.05)'
            }}
          />
        ))}
      </div>

      {/* Login Card */}
      <div className="login-card-wrapper">
        <div className="login-card" style={{ borderColor: '#374151' }}>
          
          {/* Header - Custom Slate Admin Theme */}
          <div className="login-header" style={{ background: 'linear-gradient(to bottom right, #374151, #1f2937)' }}>
            <div className="login-header-content">
              <div className="logo-container" style={{ background: 'rgba(255, 255, 255, 0.1)' }}>
                <ShieldAlert className="logo-icon text-red-500" />
              </div>
              <h1 className="login-title">Admin Portal</h1>
              <p className="login-subtitle" style={{ color: '#d1d5db' }}>Authorized administrative login only</p>
            </div>
          </div>

          {/* Form */}
          <div className="login-form-container">
            {error && (
              <div className="error-message" role="alert" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <AlertCircle className="error-icon" style={{ color: '#ef4444' }} />
                <p style={{ color: '#ef4444' }}>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email Input */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">Admin Email</label>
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
                    placeholder="admin@bloodconnect.com"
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
                    placeholder="Enter password"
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

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="login-button"
                style={{ background: 'linear-gradient(to right, #4b5563, #1f2937)' }}
              >
                {loading ? (
                  <>
                    <div className="spinner" />
                    <span>Authorizing...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="button-icon" />
                    <span>Login as Admin</span>
                    <ArrowRight className="arrow-icon" />
                  </>
                )}
              </button>
            </form>

            {/* Link back to user login */}
            <div className="divider">
              <span>User Login</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="quick-link-btn"
              style={{ width: '100%' }}
            >
              Go to Member Login Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
