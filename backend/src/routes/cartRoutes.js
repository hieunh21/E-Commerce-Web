const express = require('express');
const router = express.Router();
const CartController = require('../controllers/CartController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Tất cả các route cần xác thực người dùng
router.use(authMiddleware);

// Lấy giỏ hàng của user hiện tại
router.get('/', CartController.getUserCart);

// Thêm sản phẩm vào giỏ hàng
router.post('/add', CartController.addToCart);

// Cập nhật số lượng sản phẩm trong giỏ hàng
router.put('/update', CartController.updateCartItem);

// Xóa một sản phẩm khỏi giỏ hàng
router.delete('/remove/:product_id', CartController.removeCartItem);

// Xóa toàn bộ giỏ hàng
router.delete('/clear', CartController.clearCart);

module.exports = router; 