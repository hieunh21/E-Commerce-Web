import axios from "axios";
import API_ENDPOINTS from '../config/api';
import { createAxiosJwtInstance } from '../utils';

// Hàm lấy giỏ hàng của người dùng đã đăng nhập
export const getUserCart = async (accessToken) => {
  const axiosJWT = createAxiosJwtInstance(accessToken);
  try {
    const response = await axiosJWT.get(API_ENDPOINTS.CART.GET);
    return response.data;
  } catch (error) {
    console.error('Error getting cart:', error);
    throw error.response?.data || error.message;
  }
};

// Thêm sản phẩm vào giỏ hàng
export const addToCart = async (product, accessToken) => {
  const axiosJWT = createAxiosJwtInstance(accessToken);
  try {
    const response = await axiosJWT.post(API_ENDPOINTS.CART.ADD, {
      product_id: product.product,
      amount: product.amount,
      price: product.price
    });
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error.response?.data || error.message;
  }
};

// Cập nhật số lượng sản phẩm trong giỏ hàng
export const updateCartItem = async (productId, amount, accessToken) => {
  const axiosJWT = createAxiosJwtInstance(accessToken);
  try {
    const response = await axiosJWT.put(API_ENDPOINTS.CART.UPDATE, {
      product_id: productId,
      amount: amount
    });
    return response.data;
  } catch (error) {
    console.error('Error updating cart item:', error);
    throw error.response?.data || error.message;
  }
};

// Xóa một sản phẩm khỏi giỏ hàng
export const removeCartItem = async (productId, accessToken) => {
  const axiosJWT = createAxiosJwtInstance(accessToken);
  try {
    const response = await axiosJWT.delete(API_ENDPOINTS.CART.REMOVE(productId));
    return response.data;
  } catch (error) {
    console.error('Error removing item from cart:', error);
    throw error.response?.data || error.message;
  }
};

// Xóa toàn bộ giỏ hàng
export const clearCart = async (accessToken) => {
  const axiosJWT = createAxiosJwtInstance(accessToken);
  try {
    const response = await axiosJWT.delete(API_ENDPOINTS.CART.CLEAR);
    return response.data;
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error.response?.data || error.message;
  }
}; 