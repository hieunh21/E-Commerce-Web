const express = require('express');
const CommentController = require('../controllers/CommentController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Lấy tất cả comments của một sản phẩm (public)
router.get('/product/:productId', (req, res) => {
  CommentController.getCommentsByProduct(req, res);
});

// Tạo comment mới (yêu cầu đăng nhập)
router.post('/', authMiddleware, (req, res) => {
  CommentController.createComment(req, res);
});

// Cập nhật comment (yêu cầu đăng nhập và sở hữu comment)
router.put('/:commentId', authMiddleware, (req, res) => {
  CommentController.updateComment(req, res);
});

// Xóa comment (yêu cầu đăng nhập và sở hữu comment)
router.delete('/:commentId', authMiddleware, (req, res) => {
  CommentController.deleteComment(req, res);
});

module.exports = router; 