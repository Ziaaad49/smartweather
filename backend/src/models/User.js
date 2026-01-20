const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create({ id, username, email, password }) {
    // If password is provided, hash it
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // If id is provided (Firebase UID), use it, otherwise generate UUID
    if (id) {
      // Firebase user - password is optional (null for Firebase users)
      const [result] = await pool.query(
        'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE email = VALUES(email), username = VALUES(username), password = COALESCE(VALUES(password), password)',
        [id, username, email, hashedPassword]
      );
      return { id, username, email };
    } else {
      // Legacy registration without Firebase - generate UUID
      // Password is required for legacy registration
      if (!password) {
        throw new Error('Password is required for legacy registration');
      }
      const { v4: uuidv4 } = require('uuid');
      const userId = uuidv4();
      const [result] = await pool.query(
        'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
        [userId, username, email, hashedPassword]
      );
      return { id: userId, username, email };
    }
  }

  static async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async comparePassword(password, hashedPassword) {
    if (!hashedPassword) return false;
    return await bcrypt.compare(password, hashedPassword);
  }
}

module.exports = User;
