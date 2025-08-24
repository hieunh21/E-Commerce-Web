const express = require('express');
const UserController = require('../controllers/UserController');
const AuthController = require('../controllers/AuthController');
const { authMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

// Sử dụng AuthController cho các routes authentication
router.post('/register', AuthController.signup);
router.post('/signup', AuthController.signup);

// Chỉ sử dụng AuthController cho đăng nhập
router.post('/login', AuthController.login);

// Route profile
router.get('/profile', authMiddleware, UserController.getProfile);
router.put('/profile', authMiddleware, UserController.updateProfile);

// Route đổi mật khẩu
router.post('/change-password', authMiddleware, AuthController.changePassword);

module.exports = router;