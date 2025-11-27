import React, { useEffect, useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ activePage, onPageChange, isMobile }) => {
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '🏠',
      description: 'Home and overview'
    },
    {
      id: 'crop-recommendation',
      label: 'Crop Recommendation',
      icon: '🌱',
      description: 'Get AI-powered crop suggestions'
    },
    {
      id: 'price-prediction',
      label: 'Price Prediction',
      icon: '💰',
      description: 'Forecast crop prices'
    }
  ];

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('app-theme') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && (
        <div 
          className="sidebar-overlay"
          onClick={() => onPageChange(activePage)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isMobile ? 'mobile' : 'desktop'}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🌾</span>
            <div className="logo-text">
              <h2>Smart Ag</h2>
              <p>AI Assistant</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {navigationItems.map((item) => (
              <li key={item.id} className="nav-item">
                <button
                  className={`nav-button ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => onPageChange(item.id)}
                  title={item.description}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <div className="nav-content">
                    <span className="nav-label">{item.label}</span>
                    <span className="nav-description">{item.description}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="footer-info">
            <button
              type="button"
              onClick={toggleTheme}
              className="nav-button theme-toggle-btn"
              title="Toggle light/dark e‑ink theme"
              style={{ justifyContent: 'flex-start' }}
            >
              <span className="nav-icon" aria-hidden>{theme === 'dark' ? '🌞' : '🌙'}</span>
              <div className="nav-content" style={{ opacity: 1 }}>
                <span className="nav-label">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                <span className="nav-description">Switch theme</span>
              </div>
            </button>
            <p className="footer-text">Powered by Vishnumk~</p>
            <p className="footer-version">v1.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
