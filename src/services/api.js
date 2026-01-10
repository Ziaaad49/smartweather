import axios from 'axios';

// Clients Axios uniquement pour les API météo publiques
// (plus aucune liaison avec un backend MySQL local)

export const openMeteoApi = axios.create({
  baseURL: 'https://api.open-meteo.com/v1',
  timeout: 15000,
});

export const openMeteoGeoApi = axios.create({
  baseURL: 'https://geocoding-api.open-meteo.com/v1',
  timeout: 15000,
});
