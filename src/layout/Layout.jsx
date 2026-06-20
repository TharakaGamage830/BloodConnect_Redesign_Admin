import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import Navbar from "../components/navbar/Navbar";
import "./Layout.css";

const Layout = ({ children, user }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");

  // Extract the page ID from the current URL path
  const getPageIdFromPath = (pathname) => {
    const segments = pathname.split('/').filter(Boolean);
    return segments.length > 1 ? segments[segments.length - 1] : "dashboard";
  };

  // Update activePage when the URL changes (including on refresh)
  useEffect(() => {
    const pageId = getPageIdFromPath(location.pathname);
    setActivePage(pageId);
    // Close mobile menu when route changes
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handlePageChange = (pageId) => {
    setActivePage(pageId);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="app-layout">
      {/* Navbar at top */}
      <Navbar onMobileMenuToggle={handleMobileMenuToggle} />

      <div className="layout-body">
        {/* Sidebar on the left */}
        <Sidebar
          userRole={user?.role}
          user={user}
          activePage={activePage}
          onPageChange={handlePageChange}
          isMobileOpen={isMobileMenuOpen}
          onMobileClose={handleMobileMenuClose}
        />

        {/* Main content */}
        <main className="page-container">
          <div className="page-content">
            {children ? (
              children
            ) : (
              <div className="default-page-header">
                <h1 className="page-title">
                  {activePage
                    .split('-')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')}
                </h1>
                <p className="page-subtitle">
                  Welcome to your {activePage} page
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;