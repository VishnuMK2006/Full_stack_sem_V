import React, { useState, useEffect } from 'react';
import './OnboardingTour.css';

const OnboardingTour = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const tourSteps = [
    {
      target: '[data-tour="header"]',
      title: 'Welcome to CropVision! 🌾',
      description: 'Your AI-powered agricultural intelligence platform. Let us show you around!',
      position: 'bottom'
    },
    {
      target: '[data-tour="description"]',
      title: 'Platform Overview',
      description: 'Learn about our key features: smart recommendations, price forecasting, and weather integration.',
      position: 'bottom'
    },
    {
      target: '[data-tour="price-btn"]',
      title: 'Price Prediction 💰',
      description: 'Click here to forecast crop prices for the next 3 months based on historical data and market trends.',
      position: 'top'
    },
    {
      target: '[data-tour="unified-btn"]',
      title: 'Unified Prediction 🌾',
      description: 'Get comprehensive crop recommendations based on soil conditions, weather data, and market analysis.',
      position: 'top'
    },
    {
      target: '[data-tour="stats"]',
      title: 'Our Impact 📊',
      description: 'See how we\'re helping thousands of farmers make data-driven decisions.',
      position: 'top'
    },
    {
      target: '[data-tour="help"]',
      title: 'Need Help?',
      description: 'Click this button anytime to restart this tour. We\'re here to help you succeed!',
      position: 'left'
    }
  ];

  useEffect(() => {
    // Highlight the current element
    if (currentStep < tourSteps.length) {
      highlightElement(tourSteps[currentStep].target);
    }
  }, [currentStep]);

  const highlightElement = (selector) => {
    // Remove previous highlights
    document.querySelectorAll('.tour-highlight').forEach(el => {
      el.classList.remove('tour-highlight');
    });

    // Add highlight to current element
    const element = document.querySelector(selector);
    if (element) {
      element.classList.add('tour-highlight');
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeTour();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeTour = () => {
    // Remove all highlights
    document.querySelectorAll('.tour-highlight').forEach(el => {
      el.classList.remove('tour-highlight');
    });
    onComplete();
  };

  const handleSkip = () => {
    document.querySelectorAll('.tour-highlight').forEach(el => {
      el.classList.remove('tour-highlight');
    });
    onSkip();
  };

  const currentStepData = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  return (
    <>
      {/* Overlay backdrop */}
      <div className="tour-overlay" onClick={handleSkip}></div>

      {/* Tour tooltip */}
      <div className={`tour-tooltip tour-position-${currentStepData.position}`}>
        <div className="tour-header">
          <h3>{currentStepData.title}</h3>
          <button className="tour-close" onClick={handleSkip} aria-label="Close tour">
            ×
          </button>
        </div>
        
        <div className="tour-body">
          <p>{currentStepData.description}</p>
        </div>

        <div className="tour-footer">
          <div className="tour-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">
              {currentStep + 1} of {tourSteps.length}
            </span>
          </div>

          <div className="tour-actions">
            {currentStep > 0 && (
              <button className="tour-btn tour-btn-secondary" onClick={handlePrevious}>
                Previous
              </button>
            )}
            <button className="tour-btn tour-btn-primary" onClick={handleNext}>
              {currentStep === tourSteps.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>

      {/* Spotlight effect */}
      <div className="tour-spotlight"></div>
    </>
  );
};

export default OnboardingTour;
