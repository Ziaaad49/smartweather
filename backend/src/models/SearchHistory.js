const { pool } = require('../config/database');

class SearchHistory {
  static async getByUserId(userId) {
    const [rows] = await pool.query(
      'SELECT city_id AS id, name, country, latitude, longitude, admin1, searched_at FROM searched_cities WHERE user_id = ? ORDER BY searched_at DESC LIMIT 50',
      [userId]
    );
    return rows;
  }

  static async add(userId, city) {
    if (!userId || !city || !city.id) {
      throw new Error('Invalid search history data');
    }

    const { id, name, country, latitude, longitude, admin1 } = city;

    // With (user_id, city_id) as PRIMARY KEY, we can use ON DUPLICATE KEY UPDATE
    // to simply update the searched_at timestamp.
    await pool.query(
      `INSERT INTO searched_cities 
        (user_id, city_id, name, country, latitude, longitude, admin1, searched_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE searched_at = NOW()`,
      [userId, id, name, country, latitude, longitude, admin1]
    );

    return true;
  }

  static async clear(userId) {
    await pool.query('DELETE FROM searched_cities WHERE user_id = ?', [userId]);
  }
}

module.exports = SearchHistory;
