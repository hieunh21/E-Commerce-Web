// filepath: e:\Web ban hang\backend\src\index.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const path = require('path');

// Load environment variables
const dotenv = require('dotenv');
const envPath = path.resolve(__dirname, '.env');
console.log('Loading environment from:', envPath);
dotenv.config({ path: envPath });

console.log('Environment variables loaded, PORT =', process.env.PORT);
const port = process.env.PORT || 3001;
console.log('Using port:', port);

// Enhanced error handling for uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  console.error(err.stack);
});

// Enhanced middleware setup with logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const imageRoutes = require('./routes/imageRoutes');
const orderRoutes = require('./routes/orderRoutes');
const commentRoutes = require('./routes/commentRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const db = require('./config/db');

// Add diagnostic route
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    const [result] = await db.query('SELECT 1 as status');
    if (result && result[0] && result[0].status === 1) {
      res.json({
        status: 'OK',
        message: 'Server is running and database is connected',
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        status: 'ERR',
        message: 'Database connection issue'
      });
    }
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'ERR',
      message: `Database error: ${error.message}`
    });
  }
});

// Đăng ký routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/carts', cartRoutes);

// Phục vụ files tĩnh
app.use('/static', express.static(path.join(__dirname, '../public')));
app.use('/api/images', express.static(path.join(__dirname, '../public/images')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({
    status: 'ERR',
    message: err.message || 'Internal Server Error'
  });
});

// Global 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'ERR',
    message: 'Route not found'
  });
});

// Start server with error handling
const server = app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
  console.log(`API server is available at http://localhost:${port}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Please choose a different port.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});