import mysql from 'mysql2/promise';

// MySQL Connection Pool
export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'zerotrust',
  port: process.env.MYSQL_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export const getConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('[DB] ✅ MySQL connected');
    return connection;
  } catch (error) {
    console.error('[DB] ❌ MySQL connection failed:', error.message);
    throw error;
  }
};

export default pool;
