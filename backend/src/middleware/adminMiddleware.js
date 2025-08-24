const JwtService = require('../services/JwtService');
const db = require('../config/db');

const adminMiddleware = async (req, res, next) => {
  try {
    
    // Kiểm tra token trong header
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        status: 'ERR',
        message: 'Không tìm thấy token xác thực'
      });
    }

    // Lấy token từ header
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        status: 'ERR',
        message: 'Token không hợp lệ'
      });
    }
    // Verify token
    try {
      const decoded = JwtService.verifyAccessToken(token);
      if (!decoded || !decoded.id) {
        return res.status(401).json({
          status: 'ERR',
          message: 'Token không hợp lệ hoặc đã hết hạn'
        });
      }
      const isAdmin = decoded.isAdmin === true || 
                     decoded.isAdmin === 1 || 
                     decoded.isAdmin === '1';

      if (!isAdmin) {
       
        return res.status(403).json({
          status: 'ERR',
          message: 'Yêu cầu quyền quản trị viên'
        });
      }

      req.user = decoded;
      next();
    } catch (jwtError) {
    
      return res.status(401).json({
        status: 'ERR',
        message: 'Lỗi xác thực token: ' + jwtError.message
      });
    }
  } catch (error) {
  
    res.status(500).json({
      status: 'ERR',
      message: 'Lỗi xác thực quyền admin: ' + error.message
    });
  }
};

module.exports = adminMiddleware; 