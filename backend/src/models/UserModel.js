const db = require('../config/db');

class UserModel {
  // Tìm user theo email
  static async findByEmail(email) {
    try {
      const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      return users[0];
    } catch (error) {
      
      throw error;
    }
  }

  // Tìm user theo ID
  static async findById(id) {
    try {
      const [users] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
      return users[0];
    } catch (error) {
      
      throw error;
    }
  }

  // Tạo user mới
  static async createUser(email, password) {
    try {
      const [result] = await db.query(
        'INSERT INTO users (email, password, isAdmin) VALUES (?, ?, 0)',
        [email, password]
      );
      return { id: result.insertId, email };
    } catch (error) {
      
      throw error;
    }
  }

  // Cập nhật thông tin user
  static async updateUser(id, name, phone, address, avatar) {
    try {
      await db.query(
        'UPDATE users SET name = ?, phone = ?, address = ?, avatar = ? WHERE id = ?',
        [name, phone, address, avatar, id]
      );
      return this.findById(id);
    } catch (error) {
      
      throw error;
    }
  }
  
  // Cập nhật mật khẩu user
  static async changePassword(id, newPassword) {
    try {
      await db.query(
        'UPDATE users SET password = ? WHERE id = ?',
        [newPassword, id]
      );
      return { success: true };
    } catch (error) {
      
      throw error;
    }
  }
}

module.exports = UserModel;