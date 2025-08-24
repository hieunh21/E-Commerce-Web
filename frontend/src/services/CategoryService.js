import axios from 'axios';
import API_ENDPOINTS from '../config/api';

// Lấy tất cả danh mục
export const getAllCategories = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.CATEGORIES.GET_ALL);
    return response.data;
  } catch (error) {
    console.error('Error in getAllCategories:', error);
    throw error.response?.data || error.message;
  }
};

// Lấy danh mục kèm số lượng sản phẩm
export const getCategoriesWithProductCount = async () => {
  try {
    const response = await axios.get(API_ENDPOINTS.CATEGORIES.WITH_PRODUCT_COUNT);
    return response.data;
  } catch (error) {
    console.error('Error in getCategoriesWithProductCount:', error);
    throw error.response?.data || error.message;
  }
};

// Lấy thông tin danh mục theo ID
export const getCategoryById = async (id) => {
  try {
    const response = await axios.get(`${API_ENDPOINTS.CATEGORIES.BASE}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error in getCategoryById:', error);
    throw error.response?.data || error.message;
  }
};

// Tạo danh mục mới (chỉ admin)
export const createCategory = async (formData, token) => {
  try {
    const response = await axios.post(
      API_ENDPOINTS.CATEGORIES.BASE,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error in createCategory:', error);
    throw error.response?.data || error.message;
  }
};

// Cập nhật danh mục (chỉ admin)
export const updateCategory = async (id, formData, token) => {
  try {
    const response = await axios.put(
      `${API_ENDPOINTS.CATEGORIES.BASE}/${id}`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error in updateCategory:', error);
    throw error.response?.data || error.message;
  }
};

// Xóa danh mục (chỉ admin)
export const deleteCategory = async (id, token) => {
  try {
    const response = await axios.delete(
      `${API_ENDPOINTS.CATEGORIES.BASE}/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error in deleteCategory:', error);
    throw error.response?.data || error.message;
  }
};
