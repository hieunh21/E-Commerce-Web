import axios from "axios";
import API_ENDPOINTS from "../config/api";

// --- API cho người dùng thông thường ---

// Tạo đơn hàng mới
export const createOrder = async (data, access_token) => {
  try {
    const res = await axios.post(
      `${API_ENDPOINTS.ORDERS.CREATE}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi tạo đơn hàng",
    };
  }
};

// Lấy đơn hàng theo user ID
export const getOrdersByUser = async (access_token, page = 1, limit = 10) => {
  try {
    const res = await axios.get(
      `${API_ENDPOINTS.ORDERS.GET_ALL_BY_USER}?page=${page}&limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi lấy đơn hàng",
    };
  }
};

// Lấy chi tiết đơn hàng theo ID
export const getOrderDetails = async (id, access_token) => {
  try {
    const res = await axios.get(
      `${API_ENDPOINTS.ORDERS.GET_DETAILS.replace(':id', id)}`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || `Đã xảy ra lỗi khi lấy chi tiết đơn hàng #${id}`,
    };
  }
};

// Hủy đơn hàng
export const cancelOrder = async (id, access_token) => {
  try {
    const res = await axios.post(
      `${API_ENDPOINTS.ORDERS.CANCEL.replace(':id', id)}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi hủy đơn hàng",
    };
  }
};

// --- API cho Admin ---

// Lấy tất cả đơn hàng (Admin)
export const getAllOrders = async (limit = 0, access_token = null) => {
  try {
    const token = access_token || localStorage.getItem('access_token');
    if (!token) {
      throw new Error('Không tìm thấy token xác thực');
    }

    const res = await axios.get(
      `${API_ENDPOINTS.ORDERS.GET_ALL_ADMIN}?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi lấy tất cả đơn hàng",
    };
  }
};

// Xác nhận thanh toán
export const confirmPayment = async (id, access_token) => {
  try {
    const res = await axios.post(
      `${API_ENDPOINTS.ORDERS.CONFIRM_PAYMENT.replace(':id', id)}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi xác nhận thanh toán",
    };
  }
};

// Xác nhận đã giao hàng
export const confirmDelivery = async (id, access_token) => {
  try {
    const res = await axios.post(
      `${API_ENDPOINTS.ORDERS.CONFIRM_DELIVERY.replace(':id', id)}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        }
      }
    );
    return res.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi xác nhận giao hàng",
    };
  }
};

// Cập nhật trạng thái đơn hàng (admin)
export const updateOrderStatus = async (orderId, status, token) => {
  try {
    // Kiểm tra dữ liệu đầu vào
    if (!token) {
      return {
        status: 'ERR',
        message: 'Chưa đăng nhập hoặc token không hợp lệ',
        data: null
      };
    }
    
    if (!orderId) {
      return {
        status: 'ERR',
        message: 'Không tìm thấy ID đơn hàng',
        data: null
      };
    }
    
    if (!status) {
      return {
        status: 'ERR',
        message: 'Không có trạng thái mới để cập nhật',
        data: null
      };
    }
    
    const response = await axios.put(
      API_ENDPOINTS.ORDERS.UPDATE_STATUS.replace(':id', orderId),
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    // Trả về kết quả từ API
    return {
      status: response.data.status || 'OK',
      message: response.data.message || 'Cập nhật trạng thái đơn hàng thành công',
      data: response.data.data || null
    };
  } catch (error) {
    // Xử lý các loại lỗi phổ biến
    if (error.response?.status === 401) {
      return {
        status: 'ERR',
        message: 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại',
        data: null
      };
    } else if (error.response?.status === 403) {
      return {
        status: 'ERR',
        message: 'Bạn không có quyền thực hiện hành động này',
        data: null
      };
    } else if (error.response?.status === 404) {
      return {
        status: 'ERR',
        message: 'Không tìm thấy đơn hàng',
        data: null
      };
    } else if (error.response?.status === 400) {
      return {
        status: 'ERR',
        message: error.response.data.message || 'Dữ liệu không hợp lệ',
        data: null
      };
    }
    
    // Trả về thông báo lỗi mặc định
    return { 
      status: 'ERR', 
      message: error.response?.data?.message || 'Lỗi khi cập nhật trạng thái đơn hàng', 
      data: null 
    };
  }
};

// Xóa đơn hàng (admin)
export const deleteOrder = async (orderId, token) => {
  try {
    const response = await axios.delete(
      `${API_ENDPOINTS.ADMIN.ORDERS}/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    return { 
      status: 'ERR', 
      message: error.response?.data?.message || 'Lỗi khi xóa đơn hàng', 
      data: null 
    };
  }
};

// Lấy thống kê đơn hàng (Admin)
export const getOrderStatistics = async (token) => {
  try {
    const response = await axios.get(`${API_ENDPOINTS.ADMIN.ORDERS}/statistics`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy chi tiết sản phẩm của đơn hàng từ bảng order_details
export const getOrderProducts = async (orderId, token) => {
  try {
    if (!token) {
      return {
        status: 'ERR',
        message: 'Chưa đăng nhập hoặc token không hợp lệ',
        data: null
      };
    }
    
    const response = await axios.get(
      `${API_ENDPOINTS.ADMIN.ORDERS}/${orderId}/products`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    
    return {
      status: response.data.status || 'OK',
      message: response.data.message || 'Lấy chi tiết sản phẩm thành công',
      data: response.data.data || []
    };
  } catch (error) {
    return {
      status: 'ERR',
      message: error.response?.data?.message || 'Đã xảy ra lỗi khi lấy chi tiết sản phẩm',
      data: null
    };
  }
};

// Thống kê
export const getTotalRevenue = async () => {
  try {
    const token = localStorage.getItem('access_token');
    const response = await axios.get(
      API_ENDPOINTS.ADMIN.STATISTICS.REVENUE,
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

export const getTotalOrders = async () => {
  try {
    const token = localStorage.getItem('access_token');
    const response = await axios.get(
      API_ENDPOINTS.ADMIN.STATISTICS.ORDERS,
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

// Lấy dữ liệu thống kê doanh thu theo ngày
export const getDailySalesStats = async (startDate, endDate) => {
  try {
    const token = localStorage.getItem('access_token');
    let url = API_ENDPOINTS.ADMIN.STATISTICS.DAILY_SALES;
    
    // Thêm tham số ngày nếu có
    if (startDate && endDate) {
      url += `?startDate=${startDate}&endDate=${endDate}`;
    }
    
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    return {
      status: "ERROR",
      message: error.response?.data?.message || "Đã xảy ra lỗi khi lấy dữ liệu thống kê theo ngày",
      data: []
    };
  }
}; 