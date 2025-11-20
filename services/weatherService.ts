import { WeatherData } from "../types";

export const fetchWeatherData = async (lat: number, lon: number): Promise<WeatherData> => {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day,weather_code,wind_speed_10m`
    );
    const data = await response.json();
    
    return {
      temperature: data.current.temperature_2m,
      weatherCode: data.current.weather_code,
      isDay: !!data.current.is_day,
      windSpeed: data.current.wind_speed_10m
    };
  } catch (error) {
    console.error("Weather fetch error:", error);
    throw error;
  }
};