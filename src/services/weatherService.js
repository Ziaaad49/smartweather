
import { openMeteoApi, openMeteoGeoApi } from './api';

export async function fetchCurrentWeather({ latitude, longitude }) {
  const response = await openMeteoApi.get('/forecast', {
    params: {
      latitude,
      longitude,
      current: [
        'temperature_2m',
        'weather_code',
        'apparent_temperature',
        'uv_index',
        'wind_speed_10m',
        'wind_gusts_10m',
        'wind_direction_10m',
        'precipitation',
      ],
      daily: ['sunset', 'precipitation_sum'],
      timezone: 'auto',
    },
  });

  const current = response?.data?.current;
  const daily = response?.data?.daily;
  
  // Extraire l'heure du coucher de soleil (format ISO: "2024-01-09T18:39")
  const sunsetTime = daily?.sunset?.[0] ? daily.sunset[0].split('T')[1]?.substring(0, 5) : null;
  
  return {
    temperature: current?.temperature_2m ?? null,
    weatherCode: current?.weather_code ?? null,
    time: current?.time ?? null,
    // Données détaillées
    feelsLike: current?.apparent_temperature ?? null,
    uvIndex: current?.uv_index ?? null,
    windSpeed: current?.wind_speed_10m ?? null,
    windGusts: current?.wind_gusts_10m ?? null,
    windDirection: current?.wind_direction_10m ?? null,
    precipitation: current?.precipitation ?? null,
    precipitationSum: daily?.precipitation_sum?.[0] ?? null,
    sunset: sunsetTime,
  };
}

export async function searchCities(query, { limit = 8 } = {}) {
  const q = String(query || '').trim();
  if (!q) return [];

  const response = await openMeteoGeoApi.get('/search', {
    params: {
      name: q,
      count: limit,
      language: 'fr',
      format: 'json',
    },
  });

  const results = Array.isArray(response?.data?.results) ? response.data.results : [];
  return results.map((r) => ({
    id: `${r.id || `${r.latitude}_${r.longitude}`}_${r.name}`,
    name: r.name,
    country: r.country_code || r.country || '',
    latitude: r.latitude,
    longitude: r.longitude,
    admin1: r.admin1 || '',
  }));
}
