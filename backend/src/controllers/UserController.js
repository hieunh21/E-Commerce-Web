const UserService = require('../services/UserService');
const JwtService = require('../services/JwtService');
const db = require('../config/db');

const UserController = {
  async register(req, res) {
    const { email, password } = req.body;
    try {
      // Kiểm tra có đủ thông tin không
      if (!email || !password) {
        return res.status(400).json({ 
          status: 'ERR', 
          message: 'Email và mật khẩu không được để trống' 
        });
      }
      
      // Kiểm tra định dạng email
      if (!UserService.validateEmail(email)) {
        return res.status(400).json({ 
          status: 'ERR', 
          message: 'Email không hợp lệ' 
        });
      }
      
      const user = await UserService.signupUser(email, password);
      res.status(201).json({ status: 'OK', message: 'Đăng ký thành công', userId: user.id });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async login(req, res) {
    const { email, password } = req.body;
    try {
      const user = await UserService.loginUser(email, password);
      const accessToken = JwtService.generateAccessToken(user);
      res.json({ 
        status: 'OK', 
        data: {
          accessToken, 
          user: {
            id: user.id,
            email: user.email,
            isAdmin: user.isAdmin,
            name: user.name,
            phone: user.phone,
            address: user.address
          }
        } 
      });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await UserService.getUserDetails(req.user.id);
      res.json({ status: 'OK', data: user });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  async updateProfile(req, res) {
    const { name, phone, address, avatar } = req.body;
    
    try {
      const user = await UserService.updateUser(req.user.id, name, phone, address, avatar);
      
      // Đảm bảo avatar được trả về dưới dạng URL đầy đủ
      const responseUser = {
        ...user,
        avatar: user.avatar ? (
          user.avatar.startsWith('http') ? user.avatar : `${req.protocol}://${req.get('host')}${user.avatar}`
        ) : null
      };
      
      res.json({ status: 'OK', data: responseUser });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  // Đăng nhập và đăng ký
  async updateUserInfo(req, res) {
    try {
      const userId = req.user.id;
      const { name, phone, address, avatar } = req.body;

      const updatedUser = await UserService.updateUser(userId, name, phone, address, avatar);

      res.json({
        status: 'OK',
        message: 'Cập nhật thông tin thành công',
        data: updatedUser
      });
    } catch (error) {
      res.status(400).json({ status: 'ERR', message: error.message });
    }
  },

  // Lấy danh sách người dùng với phân trang
  async getAllUsers(req, res) {
    try {
      const { page = 1, pageSize = 10 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(pageSize);

      // Lấy tổng số người dùng
      const [totalResult] = await db.query('SELECT COUNT(*) as total FROM users');
      const total = totalResult[0].total;

      // Lấy danh sách người dùng với phân trang
      const [users] = await db.query(
        'SELECT id, name, email, phone, address, isAdmin FROM users LIMIT ? OFFSET ?',
        [parseInt(pageSize), offset]
      );

      res.json({
        status: 'OK',
        data: {
          data: users,
          total,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Lỗi khi lấy danh sách người dùng: ' + error.message
      });
    }
  },

  // Tìm kiếm người dùng
  async searchUsers(req, res) {
    try {
      const { searchText, page = 1, pageSize = 10 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(pageSize);
      
      if (!searchText) {
        return this.getAllUsers(req, res);
      }
      
      const searchPattern = `%${searchText}%`;

      // Lấy tổng số kết quả tìm kiếm
      const [totalResult] = await db.query(
        'SELECT COUNT(*) as total FROM users WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?',
        [searchPattern, searchPattern, searchPattern]
      );
      const total = totalResult[0].total;

      // Tìm kiếm người dùng với phân trang
      const [users] = await db.query(
        'SELECT id, name, email, phone, address, isAdmin FROM users WHERE name LIKE ? OR email LIKE ? OR phone LIKE ? LIMIT ? OFFSET ?',
        [searchPattern, searchPattern, searchPattern, parseInt(pageSize), offset]
      );

      res.json({
        status: 'OK',
        data: {
          data: users,
          total,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Lỗi khi tìm kiếm người dùng: ' + error.message
      });
    }
  },

  // Cập nhật thông tin người dùng
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { name, email, phone, address, isAdmin } = req.body;

      // Kiểm tra email đã tồn tại chưa (trừ người dùng hiện tại)
      if (email) {
        const [existingUser] = await db.query(
          'SELECT id FROM users WHERE email = ? AND id != ?',
          [email, id]
        );

        if (existingUser.length > 0) {
          return res.status(400).json({
            status: 'ERR',
            message: 'Email đã tồn tại'
          });
        }
      }

      // Cập nhật thông tin người dùng
      let updateQuery = 'UPDATE users SET ';
      const updateValues = [];
      const updateFields = [];

      if (name) {
        updateFields.push('name = ?');
        updateValues.push(name);
      }

      if (email) {
        updateFields.push('email = ?');
        updateValues.push(email);
      }

      if (phone) {
        updateFields.push('phone = ?');
        updateValues.push(phone);
      }

      if (address) {
        updateFields.push('address = ?');
        updateValues.push(address);
      }

      if (isAdmin !== undefined) {
        updateFields.push('isAdmin = ?');
        updateValues.push(isAdmin);
      }

      if (updateFields.length === 0) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Không có thông tin cần cập nhật'
        });
      }

      updateQuery += updateFields.join(', ') + ' WHERE id = ?';
      updateValues.push(id);

      await db.query(updateQuery, updateValues);

      // Lấy thông tin user sau khi cập nhật
      const [updatedUser] = await db.query(
        'SELECT id, name, email, phone, address, isAdmin FROM users WHERE id = ?',
        [id]
      );

      if (!updatedUser.length) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy người dùng'
        });
      }

      res.json({
        status: 'OK',
        message: 'Cập nhật thông tin người dùng thành công',
        data: updatedUser[0]
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Lỗi khi cập nhật thông tin người dùng: ' + error.message
      });
    }
  },

  // Xóa người dùng
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;

      // Không cho phép xóa chính mình
      if (id === adminId) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Không thể xóa tài khoản của chính mình'
        });
      }

      // Kiểm tra xem người dùng có tồn tại không
      const [user] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
      if (user.length === 0) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy người dùng'
        });
      }

      // Xóa người dùng
      await db.query('DELETE FROM users WHERE id = ?', [id]);

      res.json({
        status: 'OK',
        message: 'Xóa người dùng thành công'
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Lỗi khi xóa người dùng: ' + error.message
      });
    }
  }
};

module.exports = UserController;