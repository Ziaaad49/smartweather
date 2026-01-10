const express = require('express');
const SearchHistory = require('../models/SearchHistory');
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

// Get search history
router.get('/', requireAuth, async (req, res) => {
  try {
    const history = await SearchHistory.getByUserId(req.user.id);
    res.json({ searches: history });
  } catch (error) {
    console.error('Get search history error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

// Save a searched city
router.post('/', requireAuth, async (req, res) => {
  console.log(`[SEARCH] POST request from user ${req.user.id} for city:`, req.body?.city?.name);
  try {
    const normalized = normalizeCity(req.body?.city);
    
    if (!normalized.id || !normalized.name || Number.isNaN(normalized.latitude) || Number.isNaN(normalized.longitude)) {
      console.error('[SEARCH] Invalid city data:', req.body);
      return res.status(400).json({ error: 'invalid_city', message: 'Invalid city data' });
    }

    await SearchHistory.add(req.user.id, normalized);
    console.log('[SEARCH] Saved successfully');
    res.json({ ok: true });
  } catch (error) {
    console.error('Save search error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

// Clear history
router.delete('/', requireAuth, async (req, res) => {
  try {
    await SearchHistory.clear(req.user.id);
    res.json({ ok: true });
  } catch (error) {
    console.error('Clear search history error:', error);
    res.status(500).json({ error: 'internal_error', message: error.message });
  }
});

module.exports = router;
