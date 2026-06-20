import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService';

const EmailVerify = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    const activateUser = async () => {
      try {
        const data = await authService.activateAccount(token);
        setStatus('success');
        setMessage(data.message || 'Your account has been activated successfully!');
        setRole(data.role || '');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Invalid or expired activation link.');
      }
    };

    if (token) {
      activateUser();
    } else {
      setStatus('error');
      setMessage('No verification token provided.');
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-linear-to-br from-red-500 via-red-600 to-pink-600 flex items-center justify-center p-4">
      {/* Background overlay details */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/30 pointer-events-none" />

      <div className="relative w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-white/20 p-8 text-center transition-all duration-500 transform hover:scale-[1.02]">
        
        {/* Logo Section */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-600/30">
            <span className="text-white text-xl font-bold font-sans">B</span>
          </div>
          <span className="text-2xl font-bold tracking-tight text-gray-800">BloodConnect</span>
        </div>

        {/* Loading State */}
        {status === 'loading' && (
          <div className="space-y-6 animate-pulse">
            <div className="flex justify-center">
              <Loader2 className="w-16 h-16 text-red-600 animate-spin" />
            </div>
            <h2 className="text-xl font-semibold text-gray-700">Verifying Email Address</h2>
            <p className="text-gray-500 text-sm">Please wait while we verify your email activation link...</p>
          </div>
        )}

        {/* Success State */}
        {status === 'success' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-center scale-up-animation">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Activation Successful!</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              {message}
            </p>
            {(role === 'organization' || role === 'bloodbank') && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-left">
                <p className="text-xs text-blue-800 leading-relaxed">
                  <strong>Note:</strong> Since you registered as an organization/blood bank, your submitted documents will be reviewed by our administrators before you are fully approved.
                </p>
              </div>
            )}
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold py-3 px-6 rounded-xl transition duration-300 shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 hover:translate-x-1 cursor-pointer"
            >
              Continue to Login <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center shadow-inner">
                <XCircle className="w-12 h-12 text-red-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Verification Failed</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              {message}
            </p>
            <div className="pt-2">
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 px-6 rounded-xl transition duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailVerify;
