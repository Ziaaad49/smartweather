const admin = require('../config/firebase');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token for user
function generateToken(userId) {
  const secret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  return jwt.sign({ userId }, secret, { expiresIn: '7d' });
}

// Middleware to verify Firebase ID token
async function requireAuth(req, res, next) {
  try {
    const header = String(req.headers.authorization || '');
    const [scheme, token] = header.split(' ');
    
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'unauthorized', message: 'No token provided' });
    }

    // Verify token with Firebase Admin
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    // Sync user to MySQL (Lazy creation/update)
    // We try to find the user, if not found or if details changed, we update
    // Actually User.create uses ON DUPLICATE KEY UPDATE, so we can just call it.
    // However, calling it on every request might be slight overhead, but ensures data consistency.
    // For performance, we could check if user exists in session/cache, but for now this is safe.
    
    // We construct the user object. 
    // Note: Firebase UID is used as our DB ID.
    const userPayload = {
      id: uid,
      username: name || email || uid, // Fallback if display name is missing
      email: email || null
    };

    // Ensure user exists in MySQL
    await User.create(userPayload);

    // Attach user to request
    req.user = {
      id: uid,
      email: email,
      username: userPayload.username
    };
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    if (error.code && error.code.startsWith('auth/')) {
      return res.status(401).json({ error: 'unauthorized', message: 'Invalid or expired token' });
    }
    return res.status(500).json({ error: 'internal_error', message: 'Authentication failed' });
  }
}

module.exports = { requireAuth, generateToken };
