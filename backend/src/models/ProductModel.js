const db = require('../config/db');

const ProductModel = {
  async getAllProducts(limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      
      // First query to get the count using query instead of execute for better error handling
      const [countResult] = await db.query('SELECT COUNT(*) as total FROM products');
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get product count');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Query for the products
      const [rows] = await db.query(
        'SELECT * FROM products ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [numLimit, numOffset]
      );
      
      return {
        data: rows || [],
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy danh sách sản phẩm: ${error.message}`);
    }
  },

  async getProductById(id) {
    try {
      const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
      if (!rows || rows.length === 0) {
        return null;
      }
      return rows[0];
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin sản phẩm: ${error.message}`);
    }
  },

  async getProductsByType(type, limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      
      // First query to get the count using query instead of execute
      const [countResult] = await db.query(
        'SELECT COUNT(*) as total FROM products WHERE type = ?', 
        [type]
      );
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get product count by type');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Query for the products
      const [rows] = await db.query(
        'SELECT * FROM products WHERE type = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [type, numLimit, numOffset]
      );
      
      return {
        data: rows || [],
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy sản phẩm theo loại: ${error.message}`);
    }
  },

  async searchProducts(keyword, limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      const searchParam = `%${keyword}%`;
      
      // First query to get the count using query instead of execute
      const [countResult] = await db.query(
        'SELECT COUNT(*) as total FROM products WHERE name LIKE ? OR description LIKE ?',
        [searchParam, searchParam]
      );
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get product count for search');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Query for the products
      const [rows] = await db.query(
        'SELECT * FROM products WHERE name LIKE ? OR description LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [searchParam, searchParam, numLimit, numOffset]
      );
      
      return {
        data: rows || [],
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi tìm kiếm sản phẩm: ${error.message}`);
    }
  },

  async filterProducts(filters, limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      
      // Build the WHERE clause based on filters
      let whereConditions = [];
      let queryParams = [];
      
      // Filter by category
      if (filters.category_id) {
        whereConditions.push('category_id = ?');
        queryParams.push(filters.category_id);
      }
      
      // Filter by price range
      if (filters.price && filters.price.min !== null) {
        whereConditions.push('price >= ?');
        queryParams.push(filters.price.min);
      }
      
      if (filters.price && filters.price.max !== null && filters.price.max > 0) {
        whereConditions.push('price <= ?');
        queryParams.push(filters.price.max);
      }
      
      // Filter by stock range
      if (filters.stock && filters.stock.min !== null) {
        whereConditions.push('count_in_stock >= ?');
        queryParams.push(filters.stock.min);
      }
      
      if (filters.stock && filters.stock.max !== null && filters.stock.max > 0) {
        whereConditions.push('count_in_stock <= ?');
        queryParams.push(filters.stock.max);
      }
      
      // Filter by keyword (search in name and description)
      if (filters.keyword) {
        whereConditions.push('(name LIKE ? OR description LIKE ?)');
        const searchParam = `%${filters.keyword}%`;
        queryParams.push(searchParam, searchParam);
      }
      
      // If no filters, return all products
      const whereClause = whereConditions.length > 0 
        ? 'WHERE ' + whereConditions.join(' AND ') 
        : '';
      
      // First query to get the count
      const countQuery = `SELECT COUNT(*) as total FROM products ${whereClause}`;
      const [countResult] = await db.query(countQuery, queryParams);
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get filtered product count');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Query for the filtered products
      const productsQuery = `
        SELECT * FROM products 
        ${whereClause} 
        ORDER BY created_at DESC 
        LIMIT ? OFFSET ?
      `;
      
      // Add limit and offset to params
      const fullParams = [...queryParams, numLimit, numOffset];
      const [rows] = await db.query(productsQuery, fullParams);
      
      return {
        data: rows || [],
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi lọc sản phẩm: ${error.message}`);
    }
  },

  async getProductsByCategory(categoryId, limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      
      // First query to get the count
      const [countResult] = await db.query(
        'SELECT COUNT(*) as total FROM products WHERE category_id = ?', 
        [categoryId]
      );
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get product count by category');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Query for the products
      const [rows] = await db.query(
        'SELECT * FROM products WHERE category_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [categoryId, numLimit, numOffset]
      );
      
      return {
        data: rows || [],
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy sản phẩm theo danh mục: ${error.message}`);
    }
  },

  async createProduct(productData) {
    try {
      const { name, price, description, image, countInStock, rating, discount, category_id } = productData;
      
      const [result] = await db.query(
        `INSERT INTO products 
         (name, price, description, image, count_in_stock, rating, discount, category_id, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [name, price, description, image, countInStock, rating, discount, category_id || null]
      );
      
      return this.getProductById(result.insertId);
    } catch (error) {
      throw new Error(`Lỗi khi tạo sản phẩm: ${error.message}`);
    }
  },

  async updateProduct(id, productData) {
    try {
      const { name, price, description, image, countInStock, rating, discount, category_id } = productData;
      
      await db.query(
        `UPDATE products SET 
         name = ?, price = ?, description = ?, image = ?, 
         count_in_stock = ?, rating = ?, discount = ?, category_id = ?, updated_at = NOW()
         WHERE id = ?`,
        [name, price, description, image, countInStock, rating, discount, category_id || null, id]
      );
      
      return this.getProductById(id);
    } catch (error) {
      throw new Error(`Lỗi khi cập nhật sản phẩm: ${error.message}`);
    }
  },

  async deleteProduct(id) {
    try {
      const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
      if (result.affectedRows === 0) {
        return null;
      }
      return { message: 'Xóa sản phẩm thành công' };
    } catch (error) {
      throw new Error(`Lỗi khi xóa sản phẩm: ${error.message}`);
    }
  },
  
  async getTopSellingProducts(limit = 5) {
    try {
      // Calculate top selling products by summing up quantities from completed orders
      const [results] = await db.query(`
        SELECT 
          od.product_id, 
          p.name, 
          p.image, 
          p.price, 
          p.discount,
          p.count_in_stock,
          p.category_id,
          SUM(od.amount) as total_sold 
        FROM order_details od
        JOIN products p ON od.product_id = p.id
        JOIN orders o ON od.order_id = o.id
        WHERE o.is_paid = true AND o.is_cancelled = false
        GROUP BY od.product_id
        ORDER BY total_sold DESC
        LIMIT ?
      `, [limit]);
      
      return results;
    } catch (error) {
      throw new Error(`Không thể lấy danh sách sản phẩm bán chạy: ${error.message}`);
    }
  }
};

module.exports = ProductModel; 