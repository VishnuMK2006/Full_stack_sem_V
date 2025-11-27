import React, { useState, useEffect, useRef } from 'react';
import Lottie from 'lottie-react';
import './CropRecommendation.css';
import loadingAnimation from './animations/loading.json';
import locationAnimation from './animations/location.json';
import weatherAnimation from './animations/weather.json';
import plantAnimation from './animations/plant.json';

const CropRecommendation = () => {
  const [formData, setFormData] = useState({
    N: '',
    P: '',
    K: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: '',
    district: ''
  });
  
  const [recommendations, setRecommendations] = useState(null);
  const [unifiedRecommendation, setUnifiedRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [location, setLocation] = useState(null);
  const [useLocation, setUseLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [forecastDays, setForecastDays] = useState(7);
  const [activeTab, setActiveTab] = useState('basic');

  const formRef = useRef(null);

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
      console.log(lat);
      console.log(lon);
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
    setUnifiedRecommendation(null);

    try {
      let requestData;
      
      if (useLocation && location) {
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
        const allFieldsFilled = Object.values(formData).every(value => value.trim() !== '');
        if (!allFieldsFilled) {
          setError('Please fill in all fields for manual recommendation.');
          setLoading(false);
          return;
        }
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

  const handleUnifiedSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setUnifiedRecommendation(null);
    setRecommendations(null);

    const { district, ...soilData } = formData;
    if (!district.trim()) {
      setError('Please enter a district for unified prediction.');
      setLoading(false);
      return;
    }

    const soilFields = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'];
    const allSoilFieldsFilled = soilFields.every(field => formData[field] && formData[field].trim() !== '');

    if (!allSoilFieldsFilled) {
      setError('Please fill in all soil and weather data fields for unified recommendation.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/unified-predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          soil_data: soilData,
          district: district,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setUnifiedRecommendation(data);

    } catch (err) {
      setError(`Failed to get unified recommendation. ${err.message}`);
      console.error('Unified prediction error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mirror-ui-container">
      <div className="mirror-glass-panel">
        <div className="app-header">
          <div className="header-content">
            <Lottie 
              animationData={plantAnimation} 
              className="header-animation"
              loop={true}
            />
            <div className="header-text">
              <h1>CropVision</h1>
              <p>AI-Powered Agricultural Intelligence</p>
            </div>
          </div>
        </div>

        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'basic' ? 'active' : ''}`}
            onClick={() => setActiveTab('basic')}
          >
            Basic Analysis
          </button>
          <button 
            className={`tab-button ${activeTab === 'unified' ? 'active' : ''}`}
            onClick={() => setActiveTab('unified')}
          >
            Unified Prediction
          </button>
        </div>

        {/* Location Section */}
        <div className="location-section">
          <div className="location-toggle">
            <button
              type="button"
              onClick={toggleLocationMode}
              className={`location-toggle-btn ${useLocation ? 'active' : ''}`}
              disabled={loading}
            >
              <Lottie 
                animationData={locationAnimation} 
                className="location-animation"
                loop={useLocation}
              />
              <span>{useLocation ? 'Using Location Data' : 'Use My Location'}</span>
            </button>
          </div>

          {locationError && (
            <div className="error-message mirror-error">
              <p>{locationError}</p>
            </div>
          )}

          {useLocation && (
            <div className="forecast-selector">
              <label>Forecast Period</label>
              <select
                value={forecastDays}
                onChange={handleDaysChange}
                className="mirror-select"
                disabled={loading}
              >
                <option value={0}>0 Day</option>
                <option value={1}>1 Day</option>
                <option value={3}>3 Days</option>
                <option value={7}>7 Days</option>
                <option value={10}>10 Days</option>
                <option value={14}>14 Days</option>
              </select>
            </div>
          )}
        </div>

        {/* Weather Display */}
        {weatherData && (
          <div className="weather-display mirror-glass">
            <Lottie 
              animationData={weatherAnimation} 
              className="weather-animation"
              loop={true}
            />
            <div className="weather-stats">
              <div className="weather-stat">
                <span className="stat-value">{weatherData.temperature}°C</span>
                <span className="stat-label">Temperature</span>
              </div>
              <div className="weather-stat">
                <span className="stat-value">{weatherData.humidity}%</span>
                <span className="stat-label">Humidity</span>
              </div>
              <div className="weather-stat">
                <span className="stat-value">{weatherData.rainfall}mm</span>
                <span className="stat-label">Rainfall</span>
              </div>
            </div>
          </div>
        )}

        <form ref={formRef} onSubmit={activeTab === 'basic' ? handleSubmit : handleUnifiedSubmit} className="mirror-form">
          <div className="form-grid">
            <div className="input-group">
              <label>Nitrogen (N)</label>
              <input
                type="number"
                name="N"
                value={formData.N}
                onChange={handleInputChange}
                placeholder="Nitrogen"
                min="0"
                max="200"
                className="mirror-input"
              />
            </div>

            <div className="input-group">
              <label>Phosphorus (P)</label>
              <input
                type="number"
                name="P"
                value={formData.P}
                onChange={handleInputChange}
                placeholder="Phosphorus"
                min="0"
                max="200"
                className="mirror-input"
              />
            </div>

            <div className="input-group">
              <label>Potassium (K)</label>
              <input
                type="number"
                name="K"
                value={formData.K}
                onChange={handleInputChange}
                placeholder="Potassium"
                min="0"
                max="200"
                className="mirror-input"
              />
            </div>

            <div className="input-group">
              <label>Temperature (°C)</label>
              <input
                type="number"
                name="temperature"
                value={formData.temperature}
                onChange={handleInputChange}
                placeholder="Temperature"
                min="-10"
                max="50"
                step="0.1"
                disabled={useLocation}
                className={`mirror-input ${useLocation ? 'auto-filled' : ''}`}
              />
            </div>

            <div className="input-group">
              <label>Humidity (%)</label>
              <input
                type="number"
                name="humidity"
                value={formData.humidity}
                onChange={handleInputChange}
                placeholder="Humidity"
                min="0"
                max="100"
                disabled={useLocation}
                className={`mirror-input ${useLocation ? 'auto-filled' : ''}`}
              />
            </div>

            <div className="input-group">
              <label>pH Level</label>
              <input
                type="number"
                name="ph"
                value={formData.ph}
                onChange={handleInputChange}
                placeholder="pH Level"
                min="0"
                max="14"
                step="0.1"
                className="mirror-input"
              />
            </div>

            <div className="input-group">
              <label>Rainfall (mm)</label>
              <input
                type="number"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleInputChange}
                placeholder="Rainfall"
                min="0"
                max="1000"
                disabled={useLocation}
                className={`mirror-input ${useLocation ? 'auto-filled' : ''}`}
              />
            </div>

            <div className="input-group">
              <label>District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                placeholder="Enter your district"
                className="mirror-input"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className={`mirror-submit-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <Lottie 
                  animationData={loadingAnimation} 
                  className="loading-animation"
                  loop={true}
                />
                Analyzing...
              </>
            ) : (
              `Get ${activeTab === 'basic' ? 'Recommendations' : 'Unified Prediction'}`
            )}
          </button>
        </form>

        {error && (
          <div className="error-message mirror-error">
            <p>{error}</p>
          </div>
        )}

        {/* Results Section */}
        {(recommendations || unifiedRecommendation) && (
          <div className="results-section mirror-glass">
            {unifiedRecommendation && (
              <div className="unified-result">
                <h3>Optimal Crop</h3>
                <div className="main-recommendation">
                  <div className="crop-name">
                    {unifiedRecommendation.recommended_crop.recommended_crop}
                  </div>
                  <div className="confidence-score">
                    {(unifiedRecommendation.recommended_crop.confidence_score * 100).toFixed(1)}% Confidence
                  </div>
                </div>
                
                <div className="recommendation-grid">
                  <div className="recommendation-card mirror-glass">
                    <h4>Weather-Based Options</h4>
                    {unifiedRecommendation.recommended_crop.weather_top3.map(([crop, prob], index) => (
                      <div key={index} className="crop-item">
                        <span className="crop-rank">#{index + 1}</span>
                        <span className="crop-name-small">{crop}</span>
                        <span className="crop-prob">{(prob * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>

                  <div className="recommendation-card mirror-glass">
                    <h4>Market Favorable</h4>
                    {unifiedRecommendation.recommended_crop.market_crops.map((crop, index) => (
                      <div key={index} className="crop-item">
                        <span className="crop-bullet">•</span>
                        <span>{crop}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {recommendations && (
              <div className="basic-result">
                <h3>Recommended Crops</h3>
                <div className="recommendation-grid">
                  {recommendations.recommendations.map((rec, index) => (
                    <div key={index} className="recommendation-card mirror-glass">
                      <div className="crop-rank-badge">#{index + 1}</div>
                      <div className="crop-name-main">{rec.crop}</div>
                      <div className="probability-bar">
                        <div 
                          className="probability-fill"
                          style={{ width: `${rec.probability * 100}%` }}
                        ></div>
                      </div>
                      <div className="probability-text">
                        {(rec.probability * 100).toFixed(1)}% match
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CropRecommendation;