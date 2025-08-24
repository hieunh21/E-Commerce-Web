import axios from 'axios';
import API_ENDPOINTS from '../config/api';

// Tạo instance axios có khả năng tự động cập nhật token
export const axiosJWT = axios.create();

// Cache lưu trữ dữ liệu profile và thời gian hết hạn
const profileCache = {
  data: null,
  expiry: null,
  fetching: false,
  fetchPromise: null
};

// Hàm xóa cache profile
export const clearProfileCache = () => {
  profileCache.data = null;
  profileCache.expiry = null;
  profileCache.fetching = false;
  profileCache.fetchPromise = null;
};

export const loginUser = async (data) => {
  try {
    // Xóa cache khi đăng nhập tài khoản mới
    clearProfileCache();
    const response = await axios.post(API_ENDPOINTS.AUTH.LOGIN, data);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const signupUser = async (data) => {
  try {
    const response = await axios.post(API_ENDPOINTS.AUTH.REGISTER, data);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const getProfile = async (token) => {
  try {
    // Kiểm tra cache có dữ liệu và chưa hết hạn không (30 giây thay vì 10 giây)
    const now = new Date().getTime();
    if (profileCache.data && profileCache.expiry > now) {
      return profileCache.data;
    }

    // Nếu đang fetching, trả về promise đang thực hiện để tránh gọi API nhiều lần
    if (profileCache.fetching && profileCache.fetchPromise) {
      return profileCache.fetchPromise;
    }

    // Đánh dấu đang fetching và tạo promise
    profileCache.fetching = true;
    
    // Tạo và lưu promise để các lần gọi tiếp theo có thể dùng lại
    profileCache.fetchPromise = new Promise(async (resolve, reject) => {
      try {
        const response = await axios.get(API_ENDPOINTS.AUTH.PROFILE, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        // Lưu vào cache với thời gian hết hạn 30 giây
        profileCache.data = response.data;
        profileCache.expiry = now + 30000; // 30 giây
        profileCache.fetching = false;
        resolve(response.data);
      } catch (error) {
        profileCache.fetching = false;
        profileCache.fetchPromise = null;
        reject(error);
      }
    });

    return profileCache.fetchPromise;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateProfile = async (userData, token) => {
  try {
    // Xóa cache khi cập nhật thông tin
    clearProfileCache();
    const response = await axios.put(
      API_ENDPOINTS.AUTH.UPDATE_PROFILE,
      userData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Lỗi khi cập nhật thông tin cá nhân');
  }
};

export const logoutUser = async () => {
  // Xóa cache khi đăng xuất
  clearProfileCache();
  return { status: 'OK' };
};

// ADMIN FUNCTIONS

// Lấy danh sách người dùng với phân trang
export const getAllUsers = async (page = 1, pageSize = 10, token) => {
  try {
    if (!token) {
      throw new Error('Token không được cung cấp');
    }

    const response = await axios.get(`${API_ENDPOINTS.ADMIN.USERS}`, {
      params: {
        page,
        pageSize
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
    } else if (error.response?.status === 403) {
      throw new Error('Bạn không có quyền thực hiện thao tác này');
    }
    
    throw new Error(error.response?.data?.message || 'Lỗi khi lấy danh sách người dùng');
  }
};

// Tìm kiếm người dùng
export const searchUsers = async (searchText, page = 1, pageSize = 10, token) => {
  try {
    if (!token) {
      throw new Error('Token không được cung cấp');
    }
    
    const response = await axios.get(`${API_ENDPOINTS.ADMIN.USERS}/search`, {
      params: {
        searchText,
        page,
        pageSize
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
    } else if (error.response?.status === 403) {
      throw new Error('Bạn không có quyền thực hiện thao tác này');
    }
    
    throw new Error(error.response?.data?.message || 'Lỗi khi tìm kiếm người dùng');
  }
};

// Cập nhật thông tin người dùng
export const updateUser = async (userId, userData, token) => {
  try {
    const response = await axios.put(
      `${API_ENDPOINTS.ADMIN.USERS}/${userId}`,
      userData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Lỗi khi cập nhật thông tin người dùng');
  }
};

// Xóa người dùng
export const deleteUser = async (userId, token) => {
  try {
    const response = await axios.delete(
      `${API_ENDPOINTS.ADMIN.USERS}/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Lỗi khi xóa người dùng');
  }
};

// Reset mật khẩu người dùng (admin)
export const resetUserPassword = async (id, token) => {
  try {
    const response = await axios.post(`${API_ENDPOINTS.ADMIN.USERS}/${id}/reset-password`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy thông tin người dùng
export const getUserProfile = async (token) => {
  try {
    const response = await axios.get(
      API_ENDPOINTS.AUTH.PROFILE,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Lỗi khi lấy thông tin người dùng');
  }
};

// Đổi mật khẩu người dùng
export const changePassword = async (passwordData, token) => {
  try {
    const response = await axios.post(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      passwordData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { 
      status: 'ERR', 
      message: 'Lỗi khi đổi mật khẩu' 
    };
  }
};

// Thống kê
export const getTotalUsers = async () => {
  try {
    const token = localStorage.getItem('access_token');
    const response = await axios.get(
      API_ENDPOINTS.ADMIN.STATISTICS.USERS,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};