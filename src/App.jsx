import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";


import BloodDonationLanding from './components/landing/BloodDonationLanding';
import Login from './components/login/Login';
import BloodDonorRegistration from './components/register/donor/BloodDonorRegistration';
import RecipientRegistration from './components/register/recipient/RecipientRegistration';
import LayoutWrapper from './layout/LayoutWrapper';
import { useUser } from "./context/UserContext";
import UserSettings from './components/settings/UserSettings';
import EmailVerify from './components/email-verify/EmailVerify';
import AdminLogin from './components/login/AdminLogin';
import ForgotPassword from './components/login/ForgotPassword';



import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminEventManagement from './pages/admin/AdminEventManagement';
import AdminOverview from './pages/admin/AdminOverview';
import AdminReportGeneration from './pages/admin/AdminReportGeneration';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';


import BloodBankDashboard from './pages/bloodbank/BloodBankDashboard';
import BloodBankRequestBlood from './pages/bloodbank/BloodBankRequestBlood';
import BloodBankHistory from './pages/bloodbank/BloodBankHistory';


import DonorDashboard from './pages/donor/DonorDashboard';
import DonorBloodRequests from './pages/donor/DonorBloodRequests';
import DonorEvents from './pages/donor/DonorEvents';
import DonorHistory from './pages/donor/DonorHistory';


import RecipientDashboard from './pages/recipient/RecipientDashboard';
import RecipientFindDonor from './pages/recipient/RecipientFindDonor';
import RecipientHistory from './pages/recipient/RecipientHistory';


import OrganizationDashboard from './pages/organization/OrganizationDashboard';
import OrganizationEvents from './pages/organization/OrganizationEvents';
import OrganizationHistory from './pages/organization/OrganizationHistory';
import AccountDeactivated from './components/auth/AccountDeactivated';
import AccountRejected from './components/auth/AccountRejected';
import PendingApproval from './components/auth/PendingApproval';
import UserProfile from './components/profile/UserProfile';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles, userRole }) => {
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
};



function App() {
    const { user } = useUser();
    const userRole = user?.role || localStorage.getItem("userRole") || null;

  
  return (
    <div>
      <Router>
        <Routes>
          {/* existing public routes (No Layout) */}
          <Route path="/" element={<BloodDonationLanding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/donorregister" element={<BloodDonorRegistration />} />
          <Route path="/recipientregister" element={<RecipientRegistration />} />
          <Route path="/activate-email/:token" element={<EmailVerify />} />
          <Route path="/settings" element={<UserSettings />} />
          <Route path="/profile" element={<UserProfile />} />


            <Route path="/pending-approval" element={<PendingApproval />} />
            <Route path="/account-rejected" element={<AccountRejected />} />
            <Route path="/account-deactivated" element={<AccountDeactivated />} />

          {/* Here i created Admin Routes (With Layout) */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/admin/user-management" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminUserManagement /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/admin/events-management" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminEventManagement /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/admin/report" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminOverview /></LayoutWrapper>
            </ProtectedRoute>
          } />

          <Route path="/admin/generate-reports" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminReportGeneration /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/admin/audit-logs" element={
            <ProtectedRoute allowedRoles={['admin']} userRole={userRole}>
              <LayoutWrapper><AdminAuditLogs /></LayoutWrapper>
            </ProtectedRoute>
          } />
          

          {/* Donor Routes (With Layout) */}
          <Route path="/donor/dashboard" element={
            <ProtectedRoute allowedRoles={['donor']} userRole={userRole}>
              <LayoutWrapper><DonorDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/donor/events" element={
            <ProtectedRoute allowedRoles={['donor']} userRole={userRole}>
              <LayoutWrapper><DonorEvents /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/donor/blood-requests" element={
            <ProtectedRoute allowedRoles={['donor']} userRole={userRole}>
              <LayoutWrapper><DonorBloodRequests /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/donor/history" element={
            <ProtectedRoute allowedRoles={['donor']} userRole={userRole}>
              <LayoutWrapper><DonorHistory /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Individual Recipient Routes (With Layout) */}
          <Route path="/recipient/dashboard" element={
            <ProtectedRoute allowedRoles={['recipient']} userRole={userRole}>
              <LayoutWrapper><RecipientDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/recipient/find-donor" element={
            <ProtectedRoute allowedRoles={['recipient']} userRole={userRole}>
              <LayoutWrapper><RecipientFindDonor /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/recipient/history" element={
            <ProtectedRoute allowedRoles={['recipient']} userRole={userRole}>
              <LayoutWrapper><RecipientHistory /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Organization Routes (With Layout) */}
          <Route path="/organization/dashboard" element={
            <ProtectedRoute allowedRoles={['organization']} userRole={userRole}>
              <LayoutWrapper><OrganizationDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/organization/events" element={
            <ProtectedRoute allowedRoles={['organization']} userRole={userRole}>
              <LayoutWrapper><OrganizationEvents /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/organization/history" element={
            <ProtectedRoute allowedRoles={['organization']} userRole={userRole}>
              <LayoutWrapper><OrganizationHistory /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Blood Bank Routes (With Layout) */}
          <Route path="/bloodbank/dashboard" element={
            <ProtectedRoute allowedRoles={['bloodbank']} userRole={userRole}>
              <LayoutWrapper><BloodBankDashboard /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/bloodbank/request-blood" element={
            <ProtectedRoute allowedRoles={['bloodbank']} userRole={userRole}>
              <LayoutWrapper><BloodBankRequestBlood /></LayoutWrapper>
            </ProtectedRoute>
          } />
          <Route path="/bloodbank/history" element={
            <ProtectedRoute allowedRoles={['bloodbank']} userRole={userRole}>
              <LayoutWrapper><BloodBankHistory /></LayoutWrapper>
            </ProtectedRoute>
          } />

          {/* Role-based Dashboard Redirects */}
          <Route path="/dashboard" element={
            <Navigate 
              to={
                userRole === 'admin' ? '/admin/dashboard' :
                userRole === 'donor' ? '/donor/dashboard' :
                userRole === 'recipient' ? '/recipient/dashboard' :
                userRole === 'organization' ? '/organization/dashboard' :
                userRole === 'bloodbank' ? '/bloodbank/dashboard' :
                '/login'
              } 
              replace 
            />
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
              Unautherized Access
            </div>
          } />

          {/* Catch all route - redirect to dashboard or login */}
          <Route path="*" element={<Navigate to={userRole ? "/dashboard" : "/"} replace />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;