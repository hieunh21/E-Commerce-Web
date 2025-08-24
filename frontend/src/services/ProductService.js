import axios from 'axios';
import API_ENDPOINTS from '../config/api';
import { jwtDecode } from 'jwt-decode';

// Lấy tất cả sản phẩm
export const getAllProducts = async (limit = 10, page = 1) => {
  try {
    const response = await axios.get(
      API_ENDPOINTS.PRODUCTS.GET_ALL,
      { params: { limit, page } }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy thông tin sản phẩm theo ID
export const getProductById = async (id) => {
  try {
    const response = await axios.get(
      `${API_ENDPOINTS.PRODUCTS.GET_DETAIL}/${id}`
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy sản phẩm theo loại
export const getProductsByType = async (type, limit = 10, page = 1) => {
  try {
    const response = await axios.get(
      API_ENDPOINTS.PRODUCTS.BY_TYPE(type),
      { params: { limit, page } }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lấy sản phẩm theo danh mục
export const getProductsByCategory = async (categoryId, limit = 10, page = 1) => {
  try {
    const response = await axios.get(
      API_ENDPOINTS.PRODUCTS.BY_CATEGORY(categoryId),
      { params: { limit, page } }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Tìm kiếm sản phẩm
export const searchProducts = async (keyword, limit = 10, page = 1) => {
  try {
    const response = await axios.get(
      API_ENDPOINTS.PRODUCTS.SEARCH,
      { params: { keyword, limit, page } }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lọc sản phẩm theo nhiều tiêu chí
export const filterProducts = async (filters, limit = 10, page = 1) => {
  try {
    // Xây dựng các tham số lọc
    const params = { limit, page };
    
    // Thêm các tham số lọc nếu có
    if (filters.category_id !== undefined && filters.category_id !== null) {
      // Đảm bảo category_id là số
      const categoryId = Number(filters.category_id);
      if (!isNaN(categoryId)) {
        params.category_id = categoryId;
      } else {
        params.category_id = filters.category_id;
      }
    }
    
    if (filters.priceRange && (filters.priceRange[0] > 0 || filters.priceRange[1] > 0)) {
      params.minPrice = filters.priceRange[0];
      params.maxPrice = filters.priceRange[1];
    }
    if (filters.stockRange && (filters.stockRange[0] > 0 || filters.stockRange[1] > 0)) {
      params.minStock = filters.stockRange[0];
      params.maxStock = filters.stockRange[1];
    }
    // Thêm hỗ trợ tìm kiếm từ khóa trong bộ lọc
    if (filters.search) {
      params.keyword = filters.search;
    }
    
    const response = await axios.get(
      API_ENDPOINTS.PRODUCTS.FILTER,
      { params }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ADMIN FUNCTIONS

// Thêm sản phẩm mới (admin)
export const createProduct = async (productData, token) => {
  try {
    const response = await axios.post(
      API_ENDPOINTS.PRODUCTS.GET_ALL, // Vì sử dụng cùng route với người dùng
      productData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: error.message };
  }
};

// Cập nhật sản phẩm (admin)
export const updateProduct = async (id, productData, token) => {
  try {
    const response = await axios.put(
      `${API_ENDPOINTS.PRODUCTS.GET_DETAIL}/${id}`,
      productData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: error.message };
  }
};

// Xóa sản phẩm (admin)
export const deleteProduct = async (id, token) => {
  try {
    const response = await axios.delete(
      `${API_ENDPOINTS.PRODUCTS.GET_DETAIL}/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    } else if (error.response?.status === 403) {
      throw new Error('Bạn không có quyền thực hiện thao tác này');
    } else {
      throw new Error(error.response?.data?.message || 'Lỗi khi xóa sản phẩm');
    }
  }
};

export const getTopSellingProducts = async (limit = 5) => {
  try {
    const response = await axios.get(API_ENDPOINTS.PRODUCTS.TOP_SELLING, {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Thống kê
export const getTotalProducts = async () => {
  try {
    const token = localStorage.getItem('access_token');
    const response = await axios.get(
      API_ENDPOINTS.ADMIN.STATISTICS.PRODUCTS,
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