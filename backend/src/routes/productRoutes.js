const express = require('express');
const ProductController = require('../controllers/ProductController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Routes công khai - không cần xác thực
router.get('/', ProductController.getAllProducts);
router.get('/search', ProductController.searchProducts);
router.get('/type/:type', ProductController.getProductsByType);
router.get('/category/:categoryId', ProductController.getProductsByCategory);
router.get('/filter', ProductController.filterProducts);
router.get('/top-selling', ProductController.getTopSellingProducts);
router.get('/:id', ProductController.getProductById);
// Routes công khai - không cần xác thực

// Routes cần xác thực và quyền Admin
router.post('/', authMiddleware, adminMiddleware, ProductController.createProduct);
router.put('/:id', authMiddleware, adminMiddleware, ProductController.updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, ProductController.deleteProduct);

// Thêm route test xóa sản phẩm (CHỈ DÙNG CHO DEBUGGING)
router.delete('/debug/:id', async (req, res) => {
  try {
    
    
    const ProductService = require('../services/ProductService');
    const result = await ProductService.deleteProduct(req.params.id);
    
  
    res.json({ status: 'OK', message: result.message });
  } catch (error) {
  
    res.status(400).json({ status: 'ERR', message: error.message });
  }
});

module.exports = router; 