import React, { useState, useEffect } from 'react';
import './CropRecommendation.css';

const CropRecommendation = () => {
  const [formData, setFormData] = useState({
    N: '',
    P: '',
    K: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: ''
  });
  
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [location, setLocation] = useState(null);
  const [useLocation, setUseLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [forecastDays, setForecastDays] = useState(7);

  // Get user's current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setLocationError('');
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lon: longitude });
        setUseLocation(true);
        fetchWeatherData(latitude, longitude);
      },
      (error) => {
        setLocationError('Unable to retrieve your location. Please enter data manually.');
        setLoading(false);
        console.error('Location error:', error);
      }
    );
  };

  // Fetch weather data from backend
  const fetchWeatherData = async (lat, lon, days = forecastDays) => {
    try {
      const response = await fetch(`http://localhost:5000/api/weather-for-crops?lat=${lat}&lon=${lon}&days=${days}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setWeatherData(data);
      
      // Update form data with weather information
      setFormData(prev => ({
        ...prev,
        temperature: data.temperature.toString(),
        humidity: data.humidity.toString(),
        rainfall: data.rainfall.toString()
      }));
      
    } catch (err) {
      setLocationError('Failed to fetch weather data. Please enter data manually.');
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDaysChange = (e) => {
    const newDays = parseInt(e.target.value);
    setForecastDays(newDays);
    
    // If location mode is active, refetch weather data with new days
    if (useLocation && location) {
      fetchWeatherData(location.lat, location.lon, newDays);
    }
  };

  const toggleLocationMode = () => {
    if (useLocation) {
      setUseLocation(false);
      setLocation(null);
      setWeatherData(null);
      setLocationError('');
      // Reset weather fields
      setFormData(prev => ({
        ...prev,
        temperature: '',
        humidity: '',
        rainfall: ''
      }));
    } else {
      getCurrentLocation();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setRecommendations(null);

    try {
      let requestData;
      
      if (useLocation && location) {
        // Location-based recommendation
        requestData = {
          lat: location.lat,
          lon: location.lon,
          days: forecastDays,
          N: formData.N || 80,
          P: formData.P || 35,
          K: formData.K || 25,
          ph: formData.ph || 6.5
        };
      } else {
        // Manual input recommendation
        requestData = formData;
      }

      const response = await fetch('http://localhost:5000/api/crop-recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setRecommendations(data);
    } catch (err) {
      setError('Failed to get recommendations. Please check if the backend server is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
        <h2>🌱 Crop Recommendation</h2>
        <p>Get AI-powered crop recommendations using your current location or manual input</p>
        
        {/* Location Toggle */}
        <div className="location-toggle">
          <button
            type="button"
            onClick={toggleLocationMode}
            className={`location-btn ${useLocation ? 'active' : ''}`}
            disabled={loading}
          >
            {useLocation ? '📍 Using Current Location' : '🌍 Use Current Location'}
          </button>
          {locationError && (
            <div className="location-error">
              <p>⚠️ {locationError}</p>
            </div>
          )}
        </div>

        {/* Forecast Days Selection */}
        {useLocation && (
          <div className="forecast-days-selector">
            <label htmlFor="forecast-days">📅 Forecast Period:</label>
            <select
              id="forecast-days"
              value={forecastDays}
              onChange={handleDaysChange}
              className="days-dropdown"
              disabled={loading}
            >
              <option value={1}>1 day ahead</option>
              <option value={3}>3 days ahead</option>
              <option value={7}>7 days ahead</option>
              <option value={10}>10 days ahead</option>
              <option value={14}>14 days ahead</option>
            </select>
            <span className="days-note">Select how many days to consider for weather forecasting</span>
          </div>
        )}

        {/* Weather Information Display */}
        {weatherData && (
          <div className="weather-info">
            <h3>🌤️ Weather Conditions ({forecastDays}-day forecast)</h3>
            <div className="weather-grid">
              <div className="weather-item">
                <span className="weather-label">Temperature:</span>
                <span className="weather-value">{weatherData.temperature}°C</span>
              </div>
              <div className="weather-item">
                <span className="weather-label">Humidity:</span>
                <span className="weather-value">{weatherData.humidity}%</span>
              </div>
              <div className="weather-item">
                <span className="weather-label">Rainfall ({forecastDays}-day):</span>
                <span className="weather-value">{weatherData.rainfall}mm</span>
              </div>
              <div className="weather-item">
                <span className="weather-label">Current:</span>
                <span className="weather-value">{weatherData.current_weather.description}</span>
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="recommendation-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="N">Nitrogen (N) content:</label>
              <input
                type="number"
                id="N"
                name="N"
                value={formData.N}
                onChange={handleInputChange}
                placeholder="e.g., 80"
                required
                min="0"
                max="200"
              />
            </div>

            <div className="form-group">
              <label htmlFor="P">Phosphorus (P) content:</label>
              <input
                type="number"
                id="P"
                name="P"
                value={formData.P}
                onChange={handleInputChange}
                placeholder="e.g., 35"
                required
                min="0"
                max="200"
              />
            </div>

            <div className="form-group">
              <label htmlFor="K">Potassium (K) content:</label>
              <input
                type="number"
                id="K"
                name="K"
                value={formData.K}
                onChange={handleInputChange}
                placeholder="e.g., 25"
                required
                min="0"
                max="200"
              />
            </div>

            <div className="form-group">
              <label htmlFor="temperature">Temperature (°C):</label>
              <input
                type="number"
                id="temperature"
                name="temperature"
                value={formData.temperature}
                onChange={handleInputChange}
                placeholder="e.g., 20.5"
                required
                min="-10"
                max="50"
                step="0.1"
                disabled={useLocation}
                className={useLocation ? 'disabled-field' : ''}
              />
              {useLocation && <span className="field-note">🌍 Auto-filled from weather data</span>}
            </div>

            <div className="form-group">
              <label htmlFor="humidity">Humidity (%):</label>
              <input
                type="number"
                id="humidity"
                name="humidity"
                value={formData.humidity}
                onChange={handleInputChange}
                placeholder="e.g., 61"
                required
                min="0"
                max="100"
                disabled={useLocation}
                className={useLocation ? 'disabled-field' : ''}
              />
              {useLocation && <span className="field-note">🌍 Auto-filled from weather data</span>}
            </div>

            <div className="form-group">
              <label htmlFor="ph">pH level:</label>
              <input
                type="number"
                id="ph"
                name="ph"
                value={formData.ph}
                onChange={handleInputChange}
                placeholder="e.g., 5.5"
                required
                min="0"
                max="14"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label htmlFor="rainfall">Rainfall (mm):</label>
              <input
                type="number"
                id="rainfall"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleInputChange}
                placeholder="e.g., 88"
                required
                min="0"
                max="1000"
                disabled={useLocation}
                className={useLocation ? 'disabled-field' : ''}
              />
              {useLocation && <span className="field-note">🌍 Auto-filled from weather data (7-day total)</span>}
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Getting Recommendations...' : 'Get Crop Recommendations'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
          </div>
        )}

        {recommendations && (
          <div className="results-container">
            <h3>🎯 Recommended Crops</h3>
            <div className="recommendations-grid">
              {recommendations.recommendations.map((rec, index) => (
                <div key={index} className="recommendation-card">
                  <div className="crop-rank">#{index + 1}</div>
                  <div className="crop-name">{rec.crop}</div>
                  <div className="crop-probability">
                    {(rec.probability * 100).toFixed(1)}% confidence
                  </div>
                </div>
              ))}
            </div>
            
            {/* Weather Information in Results */}
            {recommendations.weather_info && (
              <div className="weather-summary">
                <h4>🌤️ Weather Data Source:</h4>
                <div className="weather-source">
                  <div><strong>Location:</strong> {recommendations.weather_info.location}</div>
                  <div><strong>Source:</strong> {recommendations.weather_info.weather_source}</div>
                  {recommendations.weather_info.current_weather && (
                    <div><strong>Current Conditions:</strong> {recommendations.weather_info.current_weather.description}</div>
                  )}
                  {recommendations.weather_info.forecast_summary && (
                    <div><strong>Forecast Period:</strong> {recommendations.weather_info.forecast_summary.forecast_days} days</div>
                  )}
                </div>
              </div>
            )}
            
            <div className="input-summary">
              <h4>📊 Your Input Conditions:</h4>
              <div className="conditions-grid">
                <div>N: {recommendations.input_conditions.N}</div>
                <div>P: {recommendations.input_conditions.P}</div>
                <div>K: {recommendations.input_conditions.K}</div>
                <div>Temperature: {recommendations.input_conditions.temperature}°C</div>
                <div>Humidity: {recommendations.input_conditions.humidity}%</div>
                <div>pH: {recommendations.input_conditions.ph}</div>
                <div>Rainfall: {recommendations.input_conditions.rainfall}mm</div>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default CropRecommendation;
