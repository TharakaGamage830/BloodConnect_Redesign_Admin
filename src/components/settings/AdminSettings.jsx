import React, { useState, useEffect } from 'react';
import { Lock, User, Bell, Shield, Eye, EyeOff, Save, X, ArrowLeft} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { authService } from '../../services/authService';
import { validatePhone } from '../../utils/validation';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AdminSettings = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    district: ''
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    bloodRequestAlerts: true,
    eventReminders: true,
    donationReminders: true
  });

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'public',
    showPhone: true,
    showEmail: false
  });

  const [districts, setDistricts] = useState([]);

  useEffect(() => {
    fetchAdminSettings();
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const data = await authService.getDistricts();
      const sortedNames = data.map(d => d.name).sort();
      setDistricts(sortedNames);
    } catch (error) {
      console.error('Error fetching districts:', error);
      // Fallback districts list
      setDistricts([
        'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
        'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
        'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
        'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
        'Moneragala', 'Ratnapura', 'Kegalle'
      ]);
    }
  };

  const fetchAdminSettings = async () => {
    try {
      const data = await adminService.getSettings();
      setProfileData(data.profile);
      setNotificationSettings(data.notifications);
      setPrivacySettings(data.privacy);
    } catch (error) {
      console.error('Error fetching settings:', error);
      showMessage('error', 'Failed to load settings');
    }
  };

  const showMessage = (type, text) => {
    if (type === 'success') {
      toast.success(text);
    } else {
      toast.error(text);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      showMessage('error', 'All password fields are required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showMessage('error', 'New password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await adminService.changePassword(passwordData);
      showMessage('success', 'Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      showMessage('error', error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    const phoneError = validatePhone(profileData.phone);
    if (phoneError) {
      showMessage('error', phoneError);
      return;
    }

    try {
      setLoading(true);
      await adminService.updateProfile(profileData);
      showMessage('success', 'Profile updated successfully');
    } catch (error) {
      showMessage('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationUpdate = async () => {
    try {
      setLoading(true);
      await adminService.updateNotificationSettings(notificationSettings);
      showMessage('success', 'Notification settings updated');
    } catch (error) {
      showMessage('error', 'Failed to update notification settings');
    } finally {
      setLoading(false);
    }
  };

  const handlePrivacyUpdate = async () => {
    try {
      setLoading(true);
      await adminService.updatePrivacySettings(privacySettings);
      showMessage('success', 'Privacy settings updated');
    } catch (error) {
      showMessage('error', 'Failed to update privacy settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">

      <div className="settings-container">
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <button 
              onClick={() => navigate(-1)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#dc2626',
                padding: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(-4px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1>Settings</h1>
              <p>Manage your account settings and preferences</p>
            </div>
          </div>
        </div>
        {/* Profile Settings */}
        <div className="settings-section">
          <div className="section-header">
            <User size={20} />
            <h2>Profile Information</h2>
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={profileData.name}
              onChange={(e) => setProfileData({...profileData, name: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={profileData.email}
              onChange={(e) => setProfileData({...profileData, email: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={profileData.phone}
              onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              value={profileData.address}
              onChange={(e) => setProfileData({...profileData, address: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>District</label>
            <select
              value={profileData.district}
              onChange={(e) => setProfileData({...profileData, district: e.target.value})}
            >
              <option value="">Select District</option>
              {districts.map(district => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
          </div>
          <button onClick={handleProfileUpdate} className="btn-primary" disabled={loading}>
            <Save size={16} />
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

        {/* Password Change */}
        <div className="settings-section">
          <div className="section-header">
            <Lock size={20} />
            <h2>Change Password</h2>
          </div>
          <div className="form-group">
            <label>Current Password</label>
            <div className="password-input">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>New Password</label>
            <div className="password-input">
              <input
                type={showNewPassword ? "text" : "password"}
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <small className="helper-text">Minimum 6 characters</small>
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <div className="password-input">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button onClick={handlePasswordChange} className="btn-primary" disabled={loading}>
            <Lock size={16} />
            {loading ? 'Changing...' : 'Change Password'}
          </button>
        </div>

        {/* Notification Settings */}
        <div className="settings-section">
          <div className="section-header">
            <Bell size={20} />
            <h2>Notification Preferences</h2>
          </div>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Email Notifications</h3>
                <p>Receive notifications via email</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationSettings.emailNotifications}
                  onChange={(e) => setNotificationSettings({
                    ...notificationSettings,
                    emailNotifications: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>SMS Notifications</h3>
                <p>Receive notifications via SMS</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationSettings.smsNotifications}
                  onChange={(e) => setNotificationSettings({
                    ...notificationSettings,
                    smsNotifications: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Blood Request Alerts</h3>
                <p>Get notified about urgent blood requests</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationSettings.bloodRequestAlerts}
                  onChange={(e) => setNotificationSettings({
                    ...notificationSettings,
                    bloodRequestAlerts: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Event Reminders</h3>
                <p>Reminders for upcoming blood donation events</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationSettings.eventReminders}
                  onChange={(e) => setNotificationSettings({
                    ...notificationSettings,
                    eventReminders: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Donation Reminders</h3>
                <p>Reminders when eligible to donate again</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationSettings.donationReminders}
                  onChange={(e) => setNotificationSettings({
                    ...notificationSettings,
                    donationReminders: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
          <button onClick={handleNotificationUpdate} className="btn-primary" disabled={loading}>
            <Save size={16} />
            Save Notification Preferences
          </button>
        </div>

        {/* Privacy Settings */}
        <div className="settings-section">
          <div className="section-header">
            <Shield size={20} />
            <h2>Privacy Settings</h2>
          </div>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Profile Visibility</h3>
                <p>Control who can see your profile</p>
              </div>
              <select
                value={privacySettings.profileVisibility}
                onChange={(e) => setPrivacySettings({
                  ...privacySettings,
                  profileVisibility: e.target.value
                })}
                className="setting-select"
              >
                <option value="public">Public</option>
                <option value="donors-only">Donors Only</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Show Phone Number</h3>
                <p>Display phone number on your profile</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={privacySettings.showPhone}
                  onChange={(e) => setPrivacySettings({
                    ...privacySettings,
                    showPhone: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <h3>Show Email Address</h3>
                <p>Display email address on your profile</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={privacySettings.showEmail}
                  onChange={(e) => setPrivacySettings({
                    ...privacySettings,
                    showEmail: e.target.checked
                  })}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
          <button onClick={handlePrivacyUpdate} className="btn-primary" disabled={loading}>
            <Save size={16} />
            Save Privacy Settings
          </button>
        </div>
      </div>

      <style>{`
        .settings-page {
          max-width: 900px;
          margin: 0 auto;
          padding: 2rem;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 1.75rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: #64748b;
          font-size: 0.875rem;
        }

        .message {
          padding: 1rem 1.5rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .message.success {
          background: #dcfce7;
          color: #16a34a;
          border: 1px solid #86efac;
        }

        .message.error {
          background: #fee2e2;
          color: #dc2626;
          border: 1px solid #fca5a5;
        }

        .close-message {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          color: inherit;
          opacity: 0.7;
        }

        .close-message:hover {
          opacity: 1;
        }

        .settings-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .settings-section {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .section-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .section-header svg {
          color: #dc2626;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group:last-of-type {
          margin-bottom: 2rem;
        }

        .form-group label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 0.625rem;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          color: #1f2937;
          transition: border-color 0.2s;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
        }

        .password-input {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-input input {
          padding-right: 2.5rem;
        }

        .toggle-password {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          color: #9ca3af;
          cursor: pointer;
          padding: 0.25rem;
          display: flex;
          align-items: center;
        }

        .toggle-password:hover {
          color: #6b7280;
        }

        .helper-text {
          display: block;
          font-size: 0.75rem;
          color: #9ca3af;
          margin-top: 0.25rem;
        }

        .settings-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .setting-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: #f9fafb;
          border-radius: 8px;
        }

        .setting-info h3 {
          font-size: 0.9375rem;
          font-weight: 500;
          color: #1f2937;
          margin-bottom: 0.25rem;
        }

        .setting-info p {
          font-size: 0.8125rem;
          color: #64748b;
        }

        .setting-select {
          padding: 0.5rem 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          color: #1f2937;
          background: white;
          cursor: pointer;
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 48px;
          height: 24px;
        }

        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #cbd5e1;
          transition: 0.3s;
          border-radius: 24px;
        }

        .slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.3s;
          border-radius: 50%;
        }

        input:checked + .slider {
          background-color: #dc2626;
        }

        input:checked + .slider:before {
          transform: translateX(24px);
        }

        .btn-primary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          justify-content: center;
          background: #dc2626;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
          width: 100%;
        }

        .btn-primary:hover:not(:disabled) {
          background: #b91c1c;
        }

        .btn-primary:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .settings-page {
            padding: 1rem;
          }

          .settings-section {
            padding: 1rem;
          }

          .setting-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .toggle-switch,
          .setting-select {
            align-self: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminSettings;
