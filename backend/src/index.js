const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const axios = require('axios');
const cors = require('cors');
const express = require('express');
const { ensureTables } = require('./config/database');

const authRouter = require('./routes/auth');
const favoritesRouter = require('./routes/favorites');
const searchesRouter = require('./routes/searches');

function getPort() {
  const p = Number(process.env.PORT || 3000);
  return Number.isFinite(p) && p > 0 ? p : 3000;
}

function getHost() {
  return process.env.HOST || '0.0.0.0';
}

const app = express();

// Configure CORS
app.use(cors({
  origin: true, 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '200kb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ ok: true, message: 'Backend API is running' });
});

// Auth routes (legacy MySQL-based auth)
app.use('/api/auth', authRouter);

// Mount protected routes
app.use('/api/mysql/favorites', favoritesRouter);
app.use('/api/mysql/searches', searchesRouter);

// Weather API (no auth required)
app.get('/api/weather/current', async (req, res) => {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    res.status(400).json({ error: 'invalid_coordinates' });
    return;
  }

  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      timeout: 15000,
      params: {
        latitude,
        longitude,
        current: ['temperature_2m', 'weather_code'],
        timezone: 'auto',
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error('Weather API error:', error);
    res.status(500).json({ error: 'weather_api_error', message: error.message });
  }
});

// Geo search API (no auth required)
app.get('/api/geo/search', async (req, res) => {
  const name = String(req.query.name || '').trim();
  const count = Number(req.query.count || 8);
  if (!name) {
    res.status(400).json({ error: 'missing_name' });
    return;
  }

  try {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      timeout: 15000,
      params: {
        name,
        count: Number.isFinite(count) ? count : 8,
        language: String(req.query.language || 'fr'),
        format: 'json',
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error('Geo API error:', error);
    res.status(500).json({ error: 'geo_api_error', message: error.message });
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'internal_error', message: err.message || 'Internal server error' });
});

const port = getPort();
const host = getHost();

ensureTables()
  .then(() => {
    app.listen(port, host, () => {
      console.log(`smartweather-backend listening on http://${host}:${port}`);
      console.log('Backend API ready');
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database tables:', err);
    process.exit(1);
  });
