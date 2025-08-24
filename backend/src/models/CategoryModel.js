const db = require('../config/db');

const CategoryModel = {
  async getAllCategories() {
    try {
      const [rows] = await db.query('SELECT * FROM categories ORDER BY name ASC');
      return rows;
    } catch (error) {
     
      throw new Error(`Lỗi khi lấy danh sách danh mục: ${error.message}`);
    }
  },

  async getCategoryById(id) {
    try {
      const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
      if (!rows || rows.length === 0) {
        return null;
      }
      return rows[0];
    } catch (error) {
     
      throw new Error(`Lỗi khi lấy thông tin danh mục: ${error.message}`);
    }
  },

  async createCategory(categoryData) {
    try {
      const { name, image } = categoryData;
      const [result] = await db.query(
        'INSERT INTO categories (name, image) VALUES (?, ?)',
        [name, image]
      );
      
      const insertedId = result.insertId;
      return this.getCategoryById(insertedId);
    } catch (error) {
     
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Tên danh mục đã tồn tại');
      }
      throw new Error(`Lỗi khi tạo danh mục: ${error.message}`);
    }
  },

  async updateCategory(id, categoryData) {
    try {
      const { name, image } = categoryData;
      await db.query(
        'UPDATE categories SET name = ?, image = ?, updated_at = NOW() WHERE id = ?',
        [name, image, id]
      );
      
      return this.getCategoryById(id);
    } catch (error) {
     
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Tên danh mục đã tồn tại');
      }
      throw new Error(`Lỗi khi cập nhật danh mục: ${error.message}`);
    }
  },

  async deleteCategory(id) {
    try {
      // Kiểm tra xem có sản phẩm nào thuộc danh mục này không
      const [productsCount] = await db.query(
        'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
        [id]
      );
      
      if (productsCount[0].count > 0) {
        throw new Error(`Không thể xóa danh mục này vì có ${productsCount[0].count} sản phẩm thuộc danh mục này`);
      }
      
      const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
     
      throw new Error(`Lỗi khi xóa danh mục: ${error.message}`);
    }
  },

  async getCategoriesWithProductCount() {
    try {
      const [rows] = await db.query(`
        SELECT 
          c.*, 
          COUNT(p.id) as product_count 
        FROM 
          categories c 
        LEFT JOIN 
          products p ON c.id = p.category_id 
        GROUP BY 
          c.id 
        ORDER BY 
          c.name ASC
      `);
      return rows;
    } catch (error) {
     
      throw new Error(`Lỗi khi lấy danh sách danh mục kèm số lượng sản phẩm: ${error.message}`);
    }
  }
};

module.exports = CategoryModel; 