import React, { useState, useEffect, useRef } from "react";
import { Settings, LogOut, User, HeartPulse, Menu, Bell, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import "./Navbar.css";

const Navbar = ({ onMobileMenuToggle }) => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications] = useState([
    
  ]);
  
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

  const unreadCount = notifications.filter(n => n.unread).length;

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
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`notification-item ${notif.unread ? 'unread' : ''}`}
                      >
                        <div className="notification-content">
                          <p className="notification-message">{notif.message}</p>
                          <span className="notification-time">{notif.time}</span>
                        </div>
                        {notif.unread && <div className="notification-dot" />}
                      </div>
                    ))}
                  </div>
                  <div className="notification-footer">
                    <button className="view-all-btn">View All</button>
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
                  <User size={20} />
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
                      <User size={24} />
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