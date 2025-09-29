import React, { useState, useEffect } from 'react';
import './App.css';
import CropRecommendation from './components/CropRecommendation';
import PricePrediction from './components/PricePrediction';
import Sidebar from './components/Sidebar';

function App() {
  const [activePage, setActivePage] = useState('crop-recommendation');
  const [isMobile, setIsMobile] = useState(false);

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
    setActivePage(page);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'crop-recommendation':
        return <CropRecommendation />;
      case 'price-prediction':
        return <PricePrediction />;
      default:
        return <CropRecommendation />;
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
        <div className="content-wrapper">
          {renderActivePage()}
        </div>
      </main>
    </div>
  );
}

export default App;
