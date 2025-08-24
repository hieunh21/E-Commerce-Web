const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/CategoryController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');



// Public routes
router.get('/', CategoryController.getAllCategories);
router.get('/with-product-count', CategoryController.getCategoriesWithProductCount);
router.get('/:id', CategoryController.getCategoryById);

// Protected routes
router.post('/', authMiddleware, adminMiddleware, CategoryController.createCategory);
router.put('/:id', authMiddleware, adminMiddleware, CategoryController.updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, CategoryController.deleteCategory);

module.exports = router;
