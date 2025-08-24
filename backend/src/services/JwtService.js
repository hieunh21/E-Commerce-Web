// filepath: e:\Web ban hang\backend\src\services\JwtService.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Lấy secret key từ biến môi trường
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error('❌ JWT_SECRET environment variable is required!');
  process.exit(1);
}

class JwtService {
  // Tạo access token từ thông tin user
  generateAccessToken(user) {
    // Chuẩn hóa trường isAdmin thành boolean - SỬA LỖI
    const isAdmin = user.isAdmin === true || 
                   user.isAdmin === 1 || 
                   user.isAdmin === '1';
    
    const payload = { 
      id: user.id, 
      email: user.email,
      isAdmin: isAdmin,  // Sử dụng giá trị boolean
      name: user.name    // Thêm trường name vào payload
    };
    
    try {
      return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
    } catch (error) {
      throw new Error('Không thể tạo token xác thực');
    }
  }

  // Hàm tương thích với code cũ
  signAccessToken(payload) {
    try {
      return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    } catch (error) {
      throw new Error('Không thể tạo token xác thực');
    }
  }

  // Xác thực token
  verifyAccessToken(token) {
    if (!token) {
      throw new Error('Token không được cung cấp');
    }
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return decoded;
    } catch (error) {
      throw new Error('Token không hợp lệ hoặc đã hết hạn');
    }
  }
}

module.exports = new JwtService();