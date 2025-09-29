import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activePage, onPageChange, isMobile }) => {
  const navigationItems = [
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
            <p className="footer-text">Powered by AI</p>
            <p className="footer-version">v1.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
