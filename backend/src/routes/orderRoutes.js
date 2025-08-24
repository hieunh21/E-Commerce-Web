const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/OrderController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Create a new order
router.post('/create', authMiddleware, OrderController.createOrder);

// Get logged in user's orders - support both routes
router.get('/user', authMiddleware, OrderController.getMyOrders);
router.get('/my-orders', authMiddleware, OrderController.getMyOrders);

// Get order by ID
router.get('/:id', authMiddleware, OrderController.getOrderById);

// Cancel an order (only for the owner of the order)
router.post('/:id/cancel', authMiddleware, OrderController.cancelOrder);

// Admin routes
// Get all orders (admin only)
router.get('/', authMiddleware, adminMiddleware, OrderController.getAllOrders);

// Update order status (admin only)
router.put('/:id/status', authMiddleware, adminMiddleware, OrderController.updateOrderStatus);

// Delete order (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, OrderController.deleteOrder);

// Xác nhận thanh toán đơn hàng
router.post('/:id/payment', authMiddleware, OrderController.confirmPayment);

module.exports = router; 