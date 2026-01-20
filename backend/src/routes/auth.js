const express = require('express');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// Normalize username
function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9._-]/g, '');
}

// Check if value looks like an email
function isEmailLike(value) {
  const v = String(value || '').trim();
  return v.includes('@');
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'missing_fields', message: 'Username and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'weak_password', message: 'Password should be at least 6 characters' });
    }

    const normalizedUsername = normalizeUsername(username);
    if (!normalizedUsername || normalizedUsername.length < 3) {
      return res.status(400).json({ error: 'invalid_username', message: 'Username is required and must be at least 3 characters' });
    }

    // Check if username already exists
    const existingUser = await User.findByUsername(normalizedUsername);
    if (existingUser) {
      return res.status(400).json({ error: 'username_taken', message: 'Username already in use' });
    }

    // Check if email already exists (if provided)
    let emailToUse = email ? String(email).trim().toLowerCase() : null;
    if (emailToUse && isEmailLike(emailToUse)) {
      const existingEmail = await User.findByEmail(emailToUse);
      if (existingEmail) {
        return res.status(400).json({ error: 'email_taken', message: 'Email already in use' });
      }
    } else {
      emailToUse = null; // Don't save invalid emails
    }

    // Create user
    const user = await User.create({
      username: normalizedUsername,
      email: emailToUse,
      password: password,
    });

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ 
        error: 'duplicate_entry', 
        message: 'Username or Email already in use' 
      });
    }

    res.status(500).json({ error: 'registration_failed', message: error.message || 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'missing_fields', message: 'Identifier and password are required' });
    }

    // Find user by email or username
    let user = null;
    if (isEmailLike(identifier)) {
      user = await User.findByEmail(identifier);
    } else {
      user = await User.findByUsername(normalizeUsername(identifier));
    }

    if (!user) {
      return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid username or password' });
    }

    // Check password
    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid username or password' });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'login_failed', message: error.message || 'Login failed' });
  }
});

module.exports = router;
