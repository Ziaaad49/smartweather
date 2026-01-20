const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDb() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('--- Users ---');
    const [users] = await connection.execute('SELECT * FROM users');
    console.log(users);

    console.log('\n--- Favorite Cities ---');
    const [favorites] = await connection.execute('SELECT * FROM favorite_cities');
    console.log(favorites);

    await connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkDb();
