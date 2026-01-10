const { pool } = require('../config/database');

class User {
  static async create({ id, username, email }) {
    // id is the Firebase UID
    const [result] = await pool.query(
      'INSERT INTO users (id, username, email) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE email = VALUES(email), username = VALUES(username)',
      [id, username, email]
    );

    return { id, username, email };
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
}

module.exports = User;
