import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const API_KEY = '5702d7538550edcf42684eb652a12a59'; // Paste your OpenWeatherMap API key here

  const [city, setCity] = useState('Kolkata');
  const [searchInput, setSearchInput] = useState('Kolkata');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('City not found! Please check the spelling.');
        } else if (response.status === 401) {
          throw new Error('Invalid API Key! Please check your OpenWeatherMap API key.');
        } else {
          throw new Error('Something went wrong. Please try again.');
        }
      }
      const data = await response.json();
      setWeather(data);
    } catch (err) {
      setError(err.message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, [city]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim() === '') return;
    setCity(searchInput.trim());
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="weather-container">
      <h1>Weather Dashboard</h1>

      <form className="search-box" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Enter city name (e.g. Kolkata, Delhi)..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p>Fetching weather data...</p>
        </div>
      )}

      {error && <p className="error-msg">{error}</p>}

      {weather && !loading && (
        <div className="weather-card">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>
          <div className="weather-main">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />
            <div className="temp">{Math.round(weather.main.temp)}°C</div>
          </div>
          <p className="description">{weather.weather[0].description}</p>

          <div className="details-grid">
            <div className="detail-box">
              <span>Humidity</span>
              <strong>{weather.main.humidity}%</strong>
            </div>
            <div className="detail-box">
              <span>Wind Speed</span>
              <strong>{weather.wind.speed} m/s</strong>
            </div>
            <div className="detail-box">
              <span>Sunrise</span>
              <strong>{formatTime(weather.sys.sunrise)}</strong>
            </div>
            <div className="detail-box">
              <span>Sunset</span>
              <strong>{formatTime(weather.sys.sunset)}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;