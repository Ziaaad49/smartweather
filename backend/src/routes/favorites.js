const express = require('express');
const Favorite = require('../models/Favorite');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function normalizeCity(city) {
  return {
    id: String(city?.id || '').trim(),
    name: String(city?.name || '').trim(),
    country: String(city?.country || '').trim(),
    latitude: Number(city?.latitude),
    longitude: Number(city?.longitude),
    admin1: String(city?.admin1 || '').trim(),
  };
}

// Get favorites
router.get('/', requireAuth, async (req, res) => {
  try {
    console.log(`[FAV] GET favorites for user ${req.user.id}`);
    const startTime = Date.now();
    const favorites = await Favorite.getByUserId(req.user.id);
    const duration = Date.now() - startTime;
    console.log(`[FAV] Successfully fetched ${favorites.length} favorites in ${duration}ms`);
    res.json({ favorites });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

// Add a favorite city
router.post('/', requireAuth, async (req, res) => {
  console.log(`[FAV] POST request from user ${req.user.id} for city:`, req.body?.city?.name);
  try {
    const normalized = normalizeCity(req.body?.city);
    
    if (!normalized.id || !normalized.name || Number.isNaN(normalized.latitude) || Number.isNaN(normalized.longitude)) {
      console.error('[FAV] Invalid city data:', req.body);
      return res.status(400).json({ error: 'invalid_city', message: 'Invalid city data' });
    }

    await Favorite.add(req.user.id, normalized);
    console.log('[FAV] Added successfully');
    res.json({ ok: true });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

// Remove favorite
router.delete('/:cityId', requireAuth, async (req, res) => {
  try {
    const cityId = String(req.params.cityId || '').trim();
    if (!cityId) return res.status(400).json({ error: 'missing_city_id' });

    await Favorite.remove(req.user.id, cityId);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete favorite error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

module.exports = router;
