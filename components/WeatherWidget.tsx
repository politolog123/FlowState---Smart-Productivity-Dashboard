import React, { useEffect, useState } from 'react';
import { WeatherData } from '../types';
import { fetchWeatherData } from '../services/weatherService';
import { motion } from 'framer-motion';
import { Cloud, CloudRain, CloudSun, Sun, Wind, Moon } from 'lucide-react';

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const data = await fetchWeatherData(position.coords.latitude, position.coords.longitude);
          setWeather(data);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      }, () => {
        // Default to London if denied
        fetchWeatherData(51.5074, -0.1278).then(setWeather).finally(() => setLoading(false));
      });
    }
  }, []);

  if (loading) return <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>;
  if (!weather) return null;

  // Icon mapping based on WMO codes
  const getWeatherIcon = () => {
    const { weatherCode, isDay } = weather;
    if (weatherCode <= 1) return isDay ? <Sun className="text-yellow-400" size={40} /> : <Moon className="text-blue-200" size={40} />;
    if (weatherCode <= 3) return <CloudSun className="text-orange-300" size={40} />;
    if (weatherCode <= 67) return <CloudRain className="text-blue-400" size={40} />;
    return <Cloud className="text-slate-400" size={40} />;
  };

  // Background gradient based on day/night and temp
  const getBackground = () => {
    if (!weather.isDay) return 'from-slate-900 to-slate-800';
    if (weather.temperature > 25) return 'from-orange-500/20 to-slate-800';
    if (weather.weatherCode > 50) return 'from-blue-900/40 to-slate-800';
    return 'from-sky-500/20 to-slate-800';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className={`rounded-xl p-6 border border-slate-700/50 bg-gradient-to-br ${getBackground()} relative overflow-hidden`}
    >
      {/* Floating decoration */}
      <motion.div 
        animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-4 -right-4 opacity-10"
      >
        <Cloud size={100} />
      </motion.div>

      <div className="flex justify-between items-start relative z-10">
        <div>
          <div className="text-3xl font-bold text-white mb-1">
            {Math.round(weather.temperature)}°C
          </div>
          <div className="text-sm text-slate-400 flex items-center gap-2">
             <Wind size={14} /> {weather.windSpeed} km/h
          </div>
        </div>
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
        >
          {getWeatherIcon()}
        </motion.div>
      </div>
      <div className="mt-4 text-xs font-medium text-slate-500 uppercase tracking-wider">
        Local Weather
      </div>
    </motion.div>
  );
};