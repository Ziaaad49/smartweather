const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

async function checkDb() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'smartweather_fav'
    });

    console.log('Connected to MySQL');
    console.log('Database:', process.env.MYSQL_DATABASE || 'smartweather_fav');
    
    console.log('\n=== Users ===');
    const [users] = await connection.execute('SELECT * FROM users');
    console.log(`Total users: ${users.length}`);
    console.table(users);

    console.log('\n=== Favorite Cities ===');
    const [favorites] = await connection.execute('SELECT * FROM favorite_cities');
    console.log(`Total favorites: ${favorites.length}`);
    console.table(favorites);

    console.log('\n=== Searched Cities ===');
    const [searches] = await connection.execute('SELECT * FROM searched_cities');
    console.log(`Total searches: ${searches.length}`);
    console.table(searches);

    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkDb();
