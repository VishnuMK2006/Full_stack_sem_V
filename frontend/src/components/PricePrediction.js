import React, { useState, useEffect } from 'react';
import './PricePrediction.css';

const PricePrediction = () => {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/available-districts');
      if (response.ok) {
        const data = await response.json();
        setDistricts(data.districts);
      }
    } catch (err) {
      console.error('Error fetching districts:', err);
    }
  };

  const handleDistrictChange = (e) => {
    setSelectedDistrict(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDistrict) return;

    setLoading(true);
    setError('');
    setPredictions(null);

    try {
      const response = await fetch('http://localhost:5000/api/price-prediction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ district: selectedDistrict }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setPredictions(data);
    } catch (err) {
      setError('Failed to get price predictions. Please check if the backend server is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
        <h2>💰 Price Prediction</h2>
        <p>Select a district to get crop price predictions for the next 3 months</p>
        
        <form onSubmit={handleSubmit} className="prediction-form">
          <div className="form-group">
            <label htmlFor="district">Select District:</label>
            <select
              id="district"
              value={selectedDistrict}
              onChange={handleDistrictChange}
              required
            >
              <option value="">Choose a district...</option>
              {districts.map((district, index) => (
                <option key={index} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="submit-button" disabled={loading || !selectedDistrict}>
            {loading ? 'Getting Predictions...' : 'Get Price Predictions'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
          </div>
        )}

        {predictions && (
          <div className="results-container">
            <h3>📈 Price Predictions for {predictions.district}</h3>
            <div className="predictions-grid">
              {Object.entries(predictions.predictions).map(([crop, prices]) => (
                <div key={crop} className="prediction-card">
                  <div className="crop-header">
                    <h4>{crop}</h4>
                    {prices.accuracy && (
                      <div className="accuracy-badge">
                        <span className="accuracy-label">Accuracy:</span>
                        <span className="accuracy-value">{prices.accuracy.accuracy_percentage}%</span>
                      </div>
                    )}
                  </div>
                  <div className="price-months">
                    <div className="month-price">
                      <span className="month-label">Month 1</span>
                      <span className="price-value">
                        {typeof prices.month1 === 'number' ? `₹${prices.month1}` : prices.month1}
                      </span>
                    </div>
                    <div className="month-price">
                      <span className="month-label">Month 2</span>
                      <span className="price-value">
                        {typeof prices.month2 === 'number' ? `₹${prices.month2}` : prices.month2}
                      </span>
                    </div>
                    <div className="month-price">
                      <span className="month-label">Month 3</span>
                      <span className="price-value">
                        {typeof prices.month3 === 'number' ? `₹${prices.month3}` : prices.month3}
                      </span>
                    </div>
                  </div>
                  {prices.accuracy && (
                    <div className="accuracy-details">
                      
                      
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
};

export default PricePrediction;
