const mysql = require('mysql2/promise');

async function check() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'smartweather_fav'
  });

  try {
    const [users] = await pool.query('SELECT * FROM users');
    console.log('Users in DB:', users.length);
    console.log(JSON.stringify(users, null, 2));

    const [favorites] = await pool.query('SELECT * FROM favorite_cities');
    console.log('Favorites in DB:', favorites.length);
    console.log(JSON.stringify(favorites, null, 2));
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await pool.end();
  }
}

check();
