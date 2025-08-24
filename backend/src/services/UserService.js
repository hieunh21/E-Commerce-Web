const UserModel = require('../models/UserModel');
const bcrypt = require('bcryptjs');
const ImageService = require('./ImageService');

// Hàm kiểm tra định dạng email
const validateEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

const signupUser = async (email, password) => {
  // Kiểm tra định dạng email
  if (!email || !validateEmail(email)) {
    throw new Error('Email không hợp lệ');
  }

  // Kiểm tra độ dài mật khẩu
  if (!password || password.length < 3) {
    throw new Error('Mật khẩu phải có ít nhất 3 ký tự');
  }

  const existingUser = await UserModel.findByEmail(email);
  if (existingUser) {
    throw new Error('Email đã được sử dụng');
  }
  
  // Hash the password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  
  const user = await UserModel.createUser(email, hashedPassword);
  return user;
};

const loginUser = async (email, password) => {
  try {
    if (!email || !password) {
      throw new Error('Email và mật khẩu không được để trống');
    }
    
    // Tìm người dùng theo email
    const user = await UserModel.findByEmail(email);
    
    if (!user) {
      throw new Error('Email hoặc mật khẩu không đúng');
    }

    // Kiểm tra mật khẩu
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      throw new Error('Email hoặc mật khẩu không đúng');
    }
    
    // Fix lỗi: trả về isAdmin thay vì is_admin
    return {
      id: user.id,
      email: user.email,
      isAdmin: user.isAdmin || user.is_admin, // Kiểm tra cả hai trường
      name: user.name,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar
    };
  } catch (error) {
    throw error;
  }
};

const getUserDetails = async (id) => {
  const user = await UserModel.findById(id);
  if (!user) {
    throw new Error('Người dùng không tồn tại');
  }
  return user;
};

const updateUser = async (id, name, phone, address, avatar) => {
  try {
    // Nếu avatar là chuỗi base64, chuyển đổi thành file và lưu URL
    let avatarUrl = avatar;
    if (avatar && ImageService.isBase64Image(avatar)) {
      avatarUrl = await ImageService.convertBase64ToFile(avatar);
    }

    // Cập nhật thông tin người dùng với URL avatar mới
    const user = await UserModel.updateUser(id, name, phone, address, avatarUrl);
    return user;
  } catch (error) {
    throw new Error(`Không thể cập nhật thông tin: ${error.message}`);
  }
};

const changePassword = async (userId, currentPassword, newPassword) => {
  // Validate input
  if (!currentPassword || !newPassword) {
    throw new Error('Mật khẩu hiện tại và mật khẩu mới không được để trống');
  }

  // Get user details
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new Error('Người dùng không tồn tại');
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    throw new Error('Mật khẩu hiện tại không đúng');
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  // Update password in database
  await UserModel.changePassword(userId, hashedPassword);
  
  return { success: true, message: 'Đổi mật khẩu thành công' };
};

module.exports = {
  signupUser,
  loginUser,
  getUserDetails,
  updateUser,
  changePassword,
  validateEmail  
};