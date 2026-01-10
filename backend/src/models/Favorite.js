const { pool } = require('../config/database');

class Favorite {
  static async getByUserId(userId) {
    const [rows] = await pool.query(
      'SELECT city_id AS id, name, country, latitude, longitude, admin1, updated_at FROM favorite_cities WHERE user_id = ? ORDER BY updated_at DESC',
      [userId]
    );
    return rows;
  }

  static async add(userId, city) {
    const { id, name, country, latitude, longitude, admin1 } = city;
    await pool.query(
      `INSERT INTO favorite_cities (user_id, city_id, name, country, latitude, longitude, admin1, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name), country=VALUES(country), latitude=VALUES(latitude),
       longitude=VALUES(longitude), admin1=VALUES(admin1), updated_at=NOW()`,
      [userId, id, name, country, latitude, longitude, admin1]
    );
  }

  static async remove(userId, cityId) {
    await pool.query(
      'DELETE FROM favorite_cities WHERE user_id = ? AND city_id = ?',
      [userId, cityId]
    );
  }
}

module.exports = Favorite;
