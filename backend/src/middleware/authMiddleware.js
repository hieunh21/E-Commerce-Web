// filepath: e:\Web ban hang\backend\src\middleware\authMiddleware.js
const JwtService = require('../services/JwtService');

const authMiddleware = (req, res, next) => {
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
    const token = authHeader.replace('Bearer ', '');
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
      message: 'Lỗi xác thực: ' + error.message
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ status: 'ERR', message: 'Không có thông tin người dùng' });
  }

  // Kiểm tra quyền admin với nhiều dạng dữ liệu
  const isAdmin = req.user.isAdmin === true || 
                 req.user.isAdmin === 1 || 
                 req.user.isAdmin === '1';
  
 

  if (!isAdmin) {
    return res.status(403).json({ status: 'ERR', message: 'Yêu cầu quyền quản trị viên' });
  }

  next();
};

module.exports = { authMiddleware, adminMiddleware };