import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import OnboardingTour from './OnboardingTour';

const Dashboard = ({ onNavigate }) => {
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    // Check if user has seen the tour before
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    if (!hasSeenTour) {
      setShowTour(true);
    }
  }, []);

  const handleTourComplete = () => {
    localStorage.setItem('hasSeenTour', 'true');
    setShowTour(false);
  };

  const handleSkipTour = () => {
    localStorage.setItem('hasSeenTour', 'true');
    setShowTour(false);
  };

  return (
    <div className="dashboard-container">
      {/* Video Background */}
      <div className="video-background">
        <video autoPlay loop muted playsInline className="background-video">
          <source 
            src="https://cdn.pixabay.com/video/2023/05/10/161394-826224808_large.mp4" 
            type="video/mp4" 
          />
          {/* Fallback for browsers that don't support video */}
          Your browser does not support the video tag.
        </video>
        <div className="video-overlay"></div>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Header Section */}
        <div className="dashboard-header" data-tour="header">
          <h1 className="dashboard-title">
            <span className="title-icon">🌾</span>
            CropVision
          </h1>
          <p className="dashboard-subtitle">Unified Crop Prediction</p>
        </div>


        {/* Action Buttons */}
        <div className="action-buttons" data-tour="actions">
          <button 
            className="action-btn primary-btn"
            onClick={() => onNavigate('price-prediction')}
            data-tour="price-btn"
          >
            <div className="btn-content">
              <span className="btn-icon">💰</span>
              <div className="btn-text">
                <h3>Price Prediction</h3>
                <p>Forecast crop prices for the next 3 months</p>
              </div>
            </div>
            <div className="btn-arrow">→</div>
          </button>

          <button 
            className="action-btn secondary-btn"
            onClick={() => onNavigate('crop-recommendation')}
            data-tour="unified-btn"
          >
            <div className="btn-content">
              <span className="btn-icon">🌾</span>
              <div className="btn-text">
                <h3>Unified Prediction</h3>
                <p>Get comprehensive crop recommendations</p>
              </div>
            </div>
            <div className="btn-arrow">→</div>
          </button>
        </div>

        {/* Help Button */}
        <button 
          className="help-button"
          onClick={() => setShowTour(true)}
          title="Restart Tour"
          data-tour="help"
        >
          <span>?</span>
        </button>
      </div>

      {/* Onboarding Tour */}
      {showTour && (
        <OnboardingTour 
          onComplete={handleTourComplete}
          onSkip={handleSkipTour}
        />
      )}
    </div>
  );
};

export default Dashboard;
