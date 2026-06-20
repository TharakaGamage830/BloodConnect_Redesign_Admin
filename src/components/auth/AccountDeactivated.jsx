import React from 'react';
import { useNavigate } from 'react-router-dom';

const AccountDeactivated = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
        <div className="mb-4">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-orange-100">
            <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Account Deactivated</h2>
        <p className="text-gray-600 mb-4">
          Your account has been deactivated by the admin.
        </p>
        <div className="bg-orange-50 border border-orange-200 rounded-md p-4 mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-2">Contact Admin:</p>
          <p className="text-sm text-gray-600">Email: admin@bloodbank.com</p>
          <p className="text-sm text-gray-600">Phone: +94 XX XXX XXXX</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default AccountDeactivated;