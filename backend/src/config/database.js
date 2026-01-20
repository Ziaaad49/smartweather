const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'smartweather_fav',
  port: Number(process.env.MYSQL_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  connectTimeout: 30000,
});

async function checkConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('MySQL connection failed:', error.message);
    return false;
  }
}

// Initialize tables
async function ensureTables() {
  let conn;
  try {
    conn = await pool.getConnection();
    
    // Create users table
    // Supports both Firebase UID (when id is provided) and legacy registration (UUID generated)
    // Password column is optional - used for legacy auth, nullable for Firebase users
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(191) PRIMARY KEY,
        username VARCHAR(191),
        email VARCHAR(191),
        password VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Ensure password column exists (migration for existing tables)
    try {
        const [columns] = await conn.query("SHOW COLUMNS FROM users LIKE 'password'");
        if (columns.length === 0) {
            await conn.query("ALTER TABLE users ADD COLUMN password VARCHAR(255) NULL");
            console.log("Added password column to users table");
        }
    } catch (e) {
        console.warn("Could not alter users table:", e.message);
    }
    
    // Ensure email is unique index if not exists? 
    // Actually, Firebase guarantees unique email. We can add index for lookup.
    try {
       await conn.query("CREATE INDEX idx_user_email ON users(email)");
    } catch (e) {
       // Ignore if index exists
    }


    await conn.query(`
      CREATE TABLE IF NOT EXISTS favorite_cities (
        user_id VARCHAR(191) NOT NULL,
        city_id VARCHAR(191) NOT NULL,
        name VARCHAR(191) NOT NULL,
        country VARCHAR(191) DEFAULT '',
        latitude DOUBLE NOT NULL,
        longitude DOUBLE NOT NULL,
        admin1 VARCHAR(191) DEFAULT '',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, city_id),
        CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS searched_cities (
        user_id VARCHAR(191) NOT NULL,
        city_id VARCHAR(191) NOT NULL,
        name VARCHAR(191) NOT NULL,
        country VARCHAR(191) DEFAULT '',
        latitude DOUBLE NOT NULL,
        longitude DOUBLE NOT NULL,
        admin1 VARCHAR(191) DEFAULT '',
        searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, city_id),
        KEY idx_user_search (user_id, searched_at),
        CONSTRAINT fk_search_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('MySQL tables ensured');
  } catch (error) {
    console.error('Error ensuring tables:', error);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { pool, checkConnection, ensureTables };
