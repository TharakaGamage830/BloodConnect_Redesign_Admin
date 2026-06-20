import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Home, 
  Users, 
  Calendar, 
  FileText, 
  Heart, 
  Search, 
  History, 
  Plus, 
  Droplets,
  HeartPulse,
  X,
  Menu,
  Shield
} from "lucide-react";
import { menuService } from "../../services/menuService";
import "./Sidebar.css";

const iconMap = {
  dashboard: <Home size={20} />,
  "user-management": <Users size={20} />,
  "events-management": <Calendar size={20} />,
  report: <FileText size={20} />,
  events: <Calendar size={20} />,
  "blood-requests": <Droplets size={20} />,
  history: <History size={20} />,
  "find-donor": <Search size={20} />,
  "request-blood": <Heart size={20} />,
  "organization-events": <Plus size={20} />,
  "audit-logs": <Shield size={20} />,
};

const Sidebar = ({ userRole, user, activePage, onPageChange, isMobileOpen, onMobileClose }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenu = async () => {
      if (!userRole) return;
      
      try {
        setLoading(true);
        setError(null);
        const data = await menuService.getMenuByRole(userRole);
        
        const menuWithIcons = data.map((item) => ({
          ...item,
          icon: iconMap[item.id] || <Home size={20} />,
        }));
        
        setMenuItems(menuWithIcons);
      } catch (err) {
        console.error("Failed to fetch menu:", err);
        setError("Failed to load menu");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [userRole]);

  const handleMenuClick = (item) => {
    onPageChange(item.id);
    onMobileClose(); // Close mobile menu after selection

    let path = "";
    switch (userRole) {
      case "admin":
        path = `/admin/${item.id}`;
        break;
      case "donor":
        path = `/donor/${item.id}`;
        break;
      case "recipient":
        path = `/recipient/${item.id}`;
        break;
      case "organization":
        path = `/organization/${item.id}`;
        break;
      case "bloodbank":
        path = `/bloodbank/${item.id}`;
        break;
      default:
        path = "/";
    }

    navigate(path);
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`sidebar-overlay ${isMobileOpen ? 'active' : ''}`} 
        onClick={onMobileClose}
      />

      {/* Sidebar */}
      <aside className={`sidebar-container ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <HeartPulse className="brand-icon" size={32} />
            <span className="brand-text">BloodConnect</span>
          </div>
          
          {/* Mobile Close Button */}
          <button className="sidebar-close-btn" onClick={onMobileClose}>
            <X size={24} />
          </button>
          
          {user && (
            <div className="sidebar-user-info">
              <div className="user-avatar">
                {user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="user-details">
                <div className="user-name">{user.name || user.username}</div>
                <div className="user-role">{userRole}</div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Menu */}
        <nav className="sidebar-menu">
          <div className="menu-section-title">Navigation</div>
          
          {loading && (
            <div className="menu-loading">
              <div className="loading-spinner"></div>
              <span>Loading menu...</span>
            </div>
          )}

          {error && (
            <div className="menu-error">
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && menuItems.map((item, index) => (
            <button
              key={item.id}
              className={`menu-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => handleMenuClick(item)}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <span className="menu-icon">{item.icon}</span>
              <div className="menu-content">
                <span className="menu-title">{item.name}</span>
              </div>
              {activePage === item.id && <div className="menu-indicator" />}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="footer-info">
            <span className="footer-version">Version 1.0.0</span>
            <span className="footer-copyright">© 2025 BloodConnect</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;