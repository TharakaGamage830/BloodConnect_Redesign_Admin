import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Eye, EyeOff, Mail, Lock, Droplets, ArrowRight, AlertCircle, ArrowLeft, KeyRound, Timer, CheckCircle2 } from 'lucide-react';
import { validateField } from '../../utils/validation';
import './Login.css';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // Step 1: Request, Step 2: Verify, Step 3: Reset, Step 4: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Timer States
  const [otpExpiryTime, setOtpExpiryTime] = useState(0);
  const [resendThrottleTime, setResendThrottleTime] = useState(0);
  
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [focusedInput, setFocusedInput] = useState(null);
  
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const containerRef = useRef(null);
  const mouseTimeoutRef = useRef(null);
  
  // Timers
  useEffect(() => {
    let interval = null;
    if (otpExpiryTime > 0) {
      interval = setInterval(() => {
        setOtpExpiryTime(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [otpExpiryTime]);

  useEffect(() => {
    let interval = null;
    if (resendThrottleTime > 0) {
      interval = setInterval(() => {
        setResendThrottleTime(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendThrottleTime]);

  // Debounced mouse tracking for interactive gradient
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

  // Handle requesting the OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    const emailError = validateField('email', email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authService.forgotPassword(email);
      if (response.success) {
        setStep(2);
        setOtpExpiryTime(60); // 1 minute expiry
        setResendThrottleTime(30); // 30s resend throttle
        setSuccessMessage('OTP sent successfully to your email.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to send OTP. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle verifying the OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6 || !/^\d+$/.test(otp)) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    if (otpExpiryTime === 0) {
      setError('The OTP code has expired. Please click Resend OTP to get a new one.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authService.verifyOtp(email, otp);
      if (response.success && response.resetToken) {
        setResetToken(response.resetToken);
        setStep(3);
        setSuccessMessage('');
        setError('');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Invalid or expired OTP code.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle password reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    const passwordError = validateField('password', password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authService.resetPassword(password, resetToken);
      if (response.success) {
        setStep(4);
        setSuccessMessage(response.message || 'Password reset successfully.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to reset password. Token may have expired.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    if (resendThrottleTime > 0) return;
    
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const response = await authService.forgotPassword(email);
      if (response.success) {
        setOtpExpiryTime(60);
        setResendThrottleTime(30);
        setSuccessMessage('A new 6-digit OTP code has been sent to your email.');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to resend OTP. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Render Step 1: Request OTP
  const renderRequestStep = () => (
    <form onSubmit={handleRequestOtp}>
      <div className="form-group">
        <label htmlFor="email" className="form-label">Email Address</label>
        <div className="input-wrapper">
          <Mail className="input-icon" />
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`form-input ${focusedInput === 'email' ? 'focused' : ''}`}
            placeholder="Enter your registered email"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="login-button mt-4">
        {loading ? (
          <>
            <div className="spinner" />
            <span>Sending OTP...</span>
          </>
        ) : (
          <>
            <span>Send Verification Code</span>
            <ArrowRight className="arrow-icon" />
          </>
        )}
      </button>

      <div className="flex justify-center mt-6">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Login</span>
        </button>
      </div>
    </form>
  );

  // Render Step 2: Verify OTP
  const renderVerifyStep = () => (
    <form onSubmit={handleVerifyOtp}>
      <div className="mb-4 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Enter the 6-digit verification code sent to <strong className="text-gray-900 dark:text-white">{email}</strong>
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="otp" className="form-label text-center">Verification Code (OTP)</label>
        <div className="input-wrapper">
          <KeyRound className="input-icon" />
          <input
            id="otp"
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, ''); // digit only
              setOtp(val);
              if (error) setError('');
            }}
            onFocus={() => setFocusedInput('otp')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`form-input tracking-[0.5em] text-center font-bold text-lg ${focusedInput === 'otp' ? 'focused' : ''}`}
            placeholder="000000"
          />
        </div>
      </div>

      {/* Countdown Timer */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 my-4">
        <div className="flex items-center gap-1.5">
          <Timer size={14} className={otpExpiryTime > 0 ? "text-primary animate-pulse" : "text-gray-400"} />
          {otpExpiryTime > 0 ? (
            <span>Expires in {Math.floor(otpExpiryTime / 60)}:{(otpExpiryTime % 60).toString().padStart(2, '0')}</span>
          ) : (
            <span className="text-red-500 font-medium">OTP Code Expired</span>
          )}
        </div>
        <div>
          {resendThrottleTime > 0 ? (
            <span className="text-gray-400">Resend in {resendThrottleTime}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              className="text-primary hover:text-primary-hover font-semibold transition-colors bg-transparent border-none cursor-pointer p-0"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>

      <button type="submit" disabled={loading || otp.length !== 6 || otpExpiryTime === 0} className="login-button">
        {loading ? (
          <>
            <div className="spinner" />
            <span>Verifying...</span>
          </>
        ) : (
          <>
            <span>Verify & Continue</span>
            <ArrowRight className="arrow-icon" />
          </>
        )}
      </button>

      <div className="flex justify-center mt-6">
        <button
          type="button"
          onClick={() => {
            setStep(1);
            setError('');
            setSuccessMessage('');
          }}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Change Email</span>
        </button>
      </div>
    </form>
  );

  // Render Step 3: Reset Password
  const renderResetStep = () => (
    <form onSubmit={handleResetPassword}>
      <div className="form-group">
        <label htmlFor="password" className="form-label">New Password</label>
        <div className="input-wrapper">
          <Lock className="input-icon" />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
            }}
            onFocus={() => setFocusedInput('password')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`form-input ${focusedInput === 'password' ? 'focused' : ''}`}
            placeholder="Min. 8 chars, A-Z, a-z, 1-9, @$!..."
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

      <div className="form-group">
        <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
        <div className="input-wrapper">
          <Lock className="input-icon" />
          <input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError('');
            }}
            onFocus={() => setFocusedInput('confirmPassword')}
            onBlur={() => setFocusedInput(null)}
            required
            className={`form-input ${focusedInput === 'confirmPassword' ? 'focused' : ''}`}
            placeholder="Re-enter your password"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="password-toggle"
            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
          >
            {showConfirmPassword ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </div>

      <button type="submit" disabled={loading} className="login-button mt-4">
        {loading ? (
          <>
            <div className="spinner" />
            <span>Resetting Password...</span>
          </>
        ) : (
          <>
            <span>Reset Password</span>
            <ArrowRight className="arrow-icon" />
          </>
        )}
      </button>
    </form>
  );

  // Render Step 4: Success
  const renderSuccessStep = () => (
    <div className="text-center py-4">
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-500">
          <CheckCircle2 size={40} />
        </div>
      </div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Password Reset Successful</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Your password has been changed. You can now log in with your new password.
      </p>
      <button
        type="button"
        onClick={() => navigate('/login')}
        className="login-button"
      >
        Go to Login
      </button>
    </div>
  );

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

      {/* Card Wrapper */}
      <div className="login-card-wrapper">
        <div className="login-card">
          
          {/* Header */}
          <div className="login-header">
            <div className="login-header-content">
              <div className="logo-container">
                <Droplets className="logo-icon" />
              </div>
              <h1 className="login-title">Reset Password</h1>
              <p className="login-subtitle">
                {step === 1 && "Retrieve your account access"}
                {step === 2 && "Enter verification code"}
                {step === 3 && "Create a secure new password"}
                {step === 4 && "All set!"}
              </p>
            </div>
          </div>

          {/* Form Area */}
          <div className="login-form-container">
            {error && (
              <div className="error-message" role="alert">
                <AlertCircle className="error-icon" />
                <p>{error}</p>
              </div>
            )}

            {successMessage && step !== 4 && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2.5" role="status">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-green-700 leading-normal">{successMessage}</p>
              </div>
            )}

            {step === 1 && renderRequestStep()}
            {step === 2 && renderVerifyStep()}
            {step === 3 && renderResetStep()}
            {step === 4 && renderSuccessStep()}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
