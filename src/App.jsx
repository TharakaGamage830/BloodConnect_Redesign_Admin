import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import NotFoundPage from './components/common/NotFoundPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LayoutWrapper from './layout/LayoutWrapper';
import { useAdmin } from "./context/AdminContext";
import AdminSettings from './components/settings/AdminSettings';
import AdminLogin from './components/login/AdminLogin';
import ForgotPassword from './components/login/ForgotPassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminEventManagement from './pages/admin/AdminEventManagement';
import AdminOverview from './pages/admin/AdminOverview';
import AdminReportGeneration from './pages/admin/AdminReportGeneration';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminProfile from './components/profile/AdminProfile';

// Protected Route Component
const ProtectedRoute = ({ children, userRole }) => {
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }
  
  if (userRole !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
};

function App() {
  const { user } = useAdmin();
  const userRole = user?.role || localStorage.getItem("userRole") || null;

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} closeOnClick pauseOnHover />
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Navigate to={userRole === 'admin' ? "/dashboard" : "/login"} replace />} />
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/settings" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminSettings /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminProfile /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Admin Routes (With Layout) */}
          <Route path="/dashboard" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/user-management" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminUserManagement /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/events-management" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminEventManagement /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/report" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminOverview /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/generate-reports" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminReportGeneration /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/audit-logs" element={
            <ProtectedRoute userRole={userRole}>
              <LayoutWrapper><AdminAuditLogs /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Unauthorized route */}
          <Route path="/unauthorized" element={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh',
              fontSize: '30px',
              color: '#dc2626'
            }}>
              Unauthorized Access
            </div>
          } />

          {/* Catch all route - show 404 page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;