const mysql = require('mysql2/promise');

// Create the connection pool with enhanced configuration
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'web_ban_hang',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  dateStrings: true // Return date/time values as strings rather than Date objects
});

// Add connection event listener
db.on('connection', (connection) => {
  console.log('Database connection established');
});

// Add error event listener for the pool
db.on('error', (err) => {
  console.error('Database error:', err);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.error('Database connection was closed. Attempting to reconnect...');
  }
});

// Test database connection
async function testConnection() {
  try {
    await db.query('SELECT 1');
    console.log('Database connection test successful');
  } catch (error) {
    console.error('Database connection test failed:', error);
    process.exit(1);
  }
}

// Run test immediately
testConnection();

module.exports = db;