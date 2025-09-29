# Weather Integration Setup

## Open-Meteo API Integration

The weather integration now uses the **Open-Meteo API**, which is completely **FREE** and requires **NO API KEY**!

### Features

- **14-day weather forecast** using Open-Meteo API (no API key required)
- **Current location detection** using browser geolocation
- **Automatic weather data integration** for crop recommendations
- **Manual input fallback** if location services are unavailable
- **High-quality weather data** with hourly and daily forecasts

### API Details

- **API Provider:** Open-Meteo (https://open-meteo.com/)
- **Cost:** Completely FREE
- **API Key:** Not required
- **Rate Limits:** Very generous (no strict limits)
- **Data Quality:** High-quality meteorological data

### Weather Data Includes

- **Temperature** (current and 14-day forecast)
- **Humidity** (relative humidity)
- **Precipitation** (rainfall data)
- **Pressure** (atmospheric pressure)
- **Wind Speed** (wind conditions)
- **Weather Descriptions** (sunny, rainy, etc.)

## API Endpoints

- `GET /api/weather?lat={lat}&lon={lon}` - Get full weather data
- `GET /api/weather-for-crops?lat={lat}&lon={lon}` - Get weather data formatted for crop recommendations
- `POST /api/crop-recommendation` - Enhanced crop recommendation with optional location support

## Usage

1. **Start the backend server:** `python app.py`
2. **Start the frontend:** `npm start`
3. **Click "Use Current Location"** to enable weather-based recommendations
4. **Or manually enter weather data** for traditional recommendations

## No Setup Required!

Unlike other weather APIs, Open-Meteo requires no registration, no API keys, and no setup. The integration works immediately out of the box! 🎉
