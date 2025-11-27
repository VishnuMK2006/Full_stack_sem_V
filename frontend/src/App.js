import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import CropRecommendation from './components/CropRecommendation';
import PricePrediction from './components/PricePrediction';
import Sidebar from './components/Sidebar';

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isMobile, setIsMobile] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handlePageChange = (page) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setActivePage(page);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 50);
    }, 300);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={handlePageChange} />;
      case 'crop-recommendation':
        return <CropRecommendation />;
      case 'price-prediction':
        return <PricePrediction />;
      default:
        return <Dashboard onNavigate={handlePageChange} />;
    }
  };

  return (
    <div className="app">
      <Sidebar 
        activePage={activePage}
        onPageChange={handlePageChange}
        isMobile={isMobile}
      />
      
      <main className={`main-content ${isMobile ? 'mobile' : 'desktop'}`}>
        <div className={`content-wrapper ${isTransitioning ? 'page-exit' : 'page-enter'}`}>
          {renderActivePage()}
        </div>
      </main>
    </div>
  );
}

export default App;
