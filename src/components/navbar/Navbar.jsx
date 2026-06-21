import React, { useState, useEffect, useRef, useCallback } from "react";
import { Settings, LogOut, User, HeartPulse, Menu, Bell, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext";
import { adminService } from "../../services/adminService";
import "./Navbar.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3000';

const Navbar = ({ onMobileMenuToggle }) => {
  const navigate = useNavigate();
  const { user, logout } = useAdmin();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch real notifications from backend
  const fetchNotifications = useCallback(async () => {
    try {
      const data = await adminService.getNotifications();
      setNotifications(data.notifications || []);
    } catch (err) {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await adminService.markNotificationAsRead(notificationId);
      fetchNotifications();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleSettingsClick = () => {
    setShowProfileMenu(false);
    navigate("/settings");
  };

  const handleLogoutClick = () => {
    logout();
    navigate("/login");
  };

  const handleProfileClick = () => {
    setShowProfileMenu(false);
    navigate("/profile");
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const profilePicUrl = user?.profilePicture ? `${API_BASE}${user.profilePicture}` : null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Left side - Mobile Menu Toggle & Logo */}
          <div className="navbar-left">
            <button 
              className="mobile-menu-toggle" 
              onClick={onMobileMenuToggle}
              aria-label="Toggle menu"
            >
              <Menu size={24} />
            </button>

            <div className="navbar-brand">
              <HeartPulse size={32} className="navbar-logo" />
              <span className="navbar-app-name">BloodConnect</span>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="navbar-actions">
            {/* Greeting */}
            <div className="navbar-greeting">
              <span className="greeting-text">
                Hello, <strong>{user?.name || user?.username || "User"}</strong>
              </span>
            </div>
            <div></div>
            {/* Notifications */}
            <div className="notification-wrapper" ref={notificationRef}>
              <button
                className="navbar-button notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>Notifications</h3>
                    <span className="notification-count">{unreadCount} new</span>
                  </div>
                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <div className="notification-empty" style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
                        No notifications yet
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notif) => (
                        <div
                          key={notif._id}
                          className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                          onClick={() => handleMarkAsRead(notif._id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="notification-content">
                            <p className="notification-message" style={{ fontWeight: !notif.isRead ? '600' : '400' }}>{notif.title || notif.message}</p>
                            <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: '0.25rem 0' }}>{notif.message}</p>
                            <span className="notification-time">{new Date(notif.createdAt).toLocaleString()}</span>
                          </div>
                          {!notif.isRead && <div className="notification-dot" />}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <button
              className="navbar-button settings-button tooltip"
              onClick={handleSettingsClick}
              data-tooltip="Settings"
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>

            {/* Profile Menu */}
            <div className="profile-menu-wrapper" ref={profileMenuRef}>
              <button
                className="profile-trigger"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                aria-label="Profile menu"
              >
                <div className="profile-picture">
                  {profilePicUrl ? (
                    <img src={profilePicUrl} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <User size={20} />
                  )}
                </div>
                <ChevronDown
                  size={16}
                  className={`profile-chevron ${showProfileMenu ? 'rotate' : ''}`}
                />
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-dropdown-avatar">
                      {profilePicUrl ? (
                        <img src={profilePicUrl} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <User size={24} />
                      )}
                    </div>
                    <div className="profile-dropdown-info">
                      <div className="profile-dropdown-name">
                        {user?.name || user?.username || "User"}
                      </div>
                      <div className="profile-dropdown-role">{user?.role}</div>
                    </div>
                  </div>
                  <div className="profile-dropdown-divider" />
                  <button
                    className="profile-dropdown-item"
                    onClick={handleProfileClick}
                  >
                    <User size={18} />
                    <span>My Profile</span>
                  </button>
                  <button
                    className="profile-dropdown-item"
                    onClick={handleSettingsClick}
                  >
                    <Settings size={18} />
                    <span>Settings</span>
                  </button>
                  <div className="profile-dropdown-divider" />
                  <button
                    className="profile-dropdown-item logout-item"
                    onClick={handleLogoutClick}
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;