const UserService = require('../services/UserService');
const JwtService = require('../services/JwtService');

const AuthController = {
  // Đăng ký
  async signup(req, res) {
    try {
      const { email, password } = req.body;
      
      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Email và mật khẩu không được để trống'
        });
      }

      // Đăng ký user mới
      const user = await UserService.signupUser(email, password);
      
      res.status(201).json({
        status: 'OK',
        message: 'Đăng ký thành công',
        data: user
      });
    } catch (error) {
      res.status(400).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Đăng nhập
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Email và mật khẩu không được để trống'
        });
      }

      // Đăng nhập
      const user = await UserService.loginUser(email, password);
      
      
      // Fix lỗi: đảm bảo trả về isAdmin với giá trị đúng
      // Không dùng phép so sánh trong việc gán giá trị
      const userData = {
        id: user.id,
        email: user.email,
        isAdmin: user.isAdmin, // Giữ nguyên giá trị isAdmin từ database
        name: user.name,
        phone: user.phone,
        address: user.address
      };
      // Tạo access token
      const accessToken = JwtService.generateAccessToken(userData);
      
      res.json({
        status: 'OK',
        message: 'Đăng nhập thành công',
        data: {
          accessToken,
          user: userData
        }
      });
    } catch (error) {
      res.status(401).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  // Đổi mật khẩu
  async changePassword(req, res) {
    try {
      const userId = req.user.id; // Lấy ID từ token xác thực
      const { currentPassword, newPassword, confirmNewPassword } = req.body;
      
      // Kiểm tra nhập liệu
      if (!currentPassword || !newPassword || !confirmNewPassword) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Vui lòng nhập đầy đủ thông tin'
        });
      }
      
      // Kiểm tra mật khẩu mới và xác nhận mật khẩu có khớp không
      if (newPassword !== confirmNewPassword) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Mật khẩu mới và xác nhận mật khẩu không khớp'
        });
      }
      
      // Kiểm tra độ dài mật khẩu mới (tối thiểu 6 ký tự)
      if (newPassword.length < 6) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
        });
      }
      
      // Thực hiện đổi mật khẩu
      const result = await UserService.changePassword(userId, currentPassword, newPassword);
      
      return res.json({
        status: 'OK',
        message: 'Đổi mật khẩu thành công'
      });
    } catch (error) {
      return res.status(400).json({
        status: 'ERR',
        message: error.message
      });
    }
  }
};

module.exports = AuthController;