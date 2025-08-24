const ProductService = require('../services/ProductService');

const ProductController = {
  async getAllProducts(req, res) {
    try {
      const { limit = 10, page = 1 } = req.query;
      const products = await ProductService.getAllProducts(limit, page);
      res.json({ status: 'OK', data: products });
    } catch (error) {
      res.status(500).json({ status: 'ERR', message: error.message });
    }
  },

  async getProductById(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductService.getProductById(id);
      res.json({ status: 'OK', data: product });
    } catch (error) {
      res.status(404).json({ status: 'ERR', message: error.message });
    }
  },

  async getProductsByType(req, res) {
    try {
      const { type } = req.params;
      const { limit = 10, page = 1 } = req.query;
      const products = await ProductService.getProductsByType(type, limit, page);
      res.json({ status: 'OK', data: products });
    } catch (error) {
      res.status(500).json({ status: 'ERR', message: error.message });
    }
  },

  async getProductsByCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const { limit = 10, page = 1 } = req.query;
      
      if (!categoryId) {
        return res.status(400).json({ status: 'ERR', message: 'ID danh mục không được để trống' });
      }
      
      const products = await ProductService.getProductsByCategory(categoryId, limit, page);
      res.json({ status: 'OK', data: products });
    } catch (error) {
      res.status(500).json({ status: 'ERR', message: error.message });
    }
  },

  async searchProducts(req, res) {
    try {
      const { keyword } = req.query;
      const { limit = 10, page = 1 } = req.query;
      
      if (!keyword) {
        return res.status(400).json({ status: 'ERR', message: 'Từ khóa tìm kiếm không được để trống' });
      }
      
      const products = await ProductService.searchProducts(keyword, limit, page);
      res.json({ status: 'OK', data: products });
    } catch (error) {
      res.status(500).json({ status: 'ERR', message: error.message });
    }
  },

  async filterProducts(req, res) {
    try {
      const { 
        type, 
        minPrice, 
        maxPrice, 
        minStock, 
        maxStock,
        keyword,
        category_id,
        limit = 10, 
        page = 1 
      } = req.query;
      
      
      const filters = {
        type: type || null,
        price: {
          min: minPrice ? Number(minPrice) : null,
          max: maxPrice ? Number(maxPrice) : null
        },
        stock: {
          min: minStock ? Number(minStock) : null,
          max: maxStock ? Number(maxStock) : null
        },
        keyword: keyword || null,
        category_id: category_id ? Number(category_id) : null
      };
      
      
      const products = await ProductService.filterProducts(filters, Number(limit), Number(page));
      res.json({ status: 'OK', data: products });
    } catch (error) {
      res.status(500).json({ status: 'ERR', message: error.message });
    }
  },

  async createProduct(req, res) {
    try {
      const productData = req.body;
      const newProduct = await ProductService.createProduct(productData);
      res.status(201).json({ status: 'OK', data: newProduct, message: 'Tạo sản phẩm thành công' });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const productData = req.body;
      const updatedProduct = await ProductService.updateProduct(id, productData);
      res.json({ status: 'OK', data: updatedProduct, message: 'Cập nhật sản phẩm thành công' });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async deleteProduct(req, res) {
    try {
      
      const { id } = req.params;
      const result = await ProductService.deleteProduct(id);
      res.json({ status: 'OK', message: result.message });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async getTopSellingProducts(req, res) {
    try {
      const { limit = 5 } = req.query;
      const topProducts = await ProductService.getTopSellingProducts(Number(limit));
      res.json({ 
        status: 'OK', 
        data: topProducts 
      });
    } catch (error) {
      res.status(500).json({ 
        status: 'ERR', 
        message: error.message 
      });
    }
  }
};

module.exports = ProductController; 