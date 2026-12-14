import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchStationLatest, fetchStationForecast } from '../services/api';

const LocationContext = createContext();

export function LocationProvider({ children }) {
  // Default to site_115 (Delhi NSIT Dwarka)
  const [selectedStation, setSelectedStation] = useState({
    station_id: 'site_115',
    station_name: 'NSIT Dwarka, Delhi - CPCB',
    city_name: 'Delhi',
    state_name: 'Delhi',
    latitude: 28.609,
    longitude: 77.032
  });

  const [currentReading, setCurrentReading] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('aeris_favorites');
      return saved ? JSON.parse(saved) : ['site_115', 'site_162', 'site_5110'];
    } catch {
      return ['site_115', 'site_162', 'site_5110'];
    }
  });

  const toggleFavorite = (stId) => {
    setFavorites(prev => {
      const next = prev.includes(stId) ? prev.filter(id => id !== stId) : [...prev, stId];
      try {
        localStorage.setItem('aeris_favorites', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const loadStationData = async (stationId) => {
    setLoading(true);
    setError(null);
    try {
      const [latest, forecast] = await Promise.all([
        fetchStationLatest(stationId),
        fetchStationForecast(stationId).catch(() => null)
      ]);
      setCurrentReading(latest);
      setForecastData(forecast);
      if (latest && latest.station) {
        setSelectedStation(latest.station);
      }
    } catch (err) {
      console.error('Failed to load station data:', err);
      setError('Unable to retrieve observations for this station.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStation?.station_id) {
      loadStationData(selectedStation.station_id);
    }
  }, [selectedStation?.station_id]);

  const selectStation = (station) => {
    setSelectedStation(station);
  };

  return (
    <LocationContext.Provider
      value={{
        selectedStation,
        selectStation,
        currentReading,
        forecastData,
        loading,
        error,
        refresh: () => loadStationData(selectedStation.station_id),
        favorites,
        toggleFavorite,
        isFavorite: (id) => favorites.includes(id)
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  return useContext(LocationContext);
}
