const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const OrderController = require('../controllers/OrderController');
const CommentController = require('../controllers/CommentController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const AdminController = require('../controllers/AdminController');

// Routes cho quản lý người dùng - thêm authMiddleware trước adminMiddleware
router.get('/users', authMiddleware, adminMiddleware, UserController.getAllUsers);
router.get('/users/search', authMiddleware, adminMiddleware, UserController.searchUsers);
router.put('/users/:id', authMiddleware, adminMiddleware, UserController.updateUser);
router.delete('/users/:id', authMiddleware, adminMiddleware, UserController.deleteUser);

// Routes cho quản lý đơn hàng - thêm authMiddleware trước adminMiddleware
router.get('/orders', authMiddleware, adminMiddleware, OrderController.getAllOrders);
router.get('/orders/:id', authMiddleware, adminMiddleware, OrderController.getOrderById);
router.put('/orders/:id', authMiddleware, adminMiddleware, OrderController.updateOrderStatus);
router.delete('/orders/:id', authMiddleware, adminMiddleware, OrderController.deleteOrder);
router.get('/orders/:id/products', authMiddleware, adminMiddleware, OrderController.getOrderProducts);

// Routes cho quản lý bình luận
router.get('/comments', authMiddleware, adminMiddleware, CommentController.getAllComments);
router.get('/comments/search', authMiddleware, adminMiddleware, CommentController.searchComments);
router.delete('/comments/:commentId', authMiddleware, adminMiddleware, CommentController.adminDeleteComment);

// Thêm routes thống kê
router.get('/statistics/revenue', authMiddleware, adminMiddleware, AdminController.getTotalRevenue);
router.get('/statistics/orders', authMiddleware, adminMiddleware, AdminController.getTotalOrders);
router.get('/statistics/users', authMiddleware, adminMiddleware, AdminController.getTotalUsers);
router.get('/statistics/products', authMiddleware, adminMiddleware, AdminController.getTotalProducts);
router.get('/statistics/daily-sales', authMiddleware, adminMiddleware, AdminController.getDailySalesStats);

module.exports = router; 