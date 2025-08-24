// API configuration
const API_BASE_URL = 'http://localhost:3001/api';

const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    REGISTER: `${API_BASE_URL}/auth/register`,
    REFRESH_TOKEN: `${API_BASE_URL}/auth/refresh-token`,
    PROFILE: `${API_BASE_URL}/auth/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
    CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
  },
  
  // User endpoints
  USER: {
    PROFILE: `${API_BASE_URL}/auth/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
  },
  
  // Products endpoints
  PRODUCTS: {
    BASE: `${API_BASE_URL}/products`,
    GET_ALL: `${API_BASE_URL}/products`,
    GET_DETAIL: `${API_BASE_URL}/products`,  // + product ID
    SEARCH: `${API_BASE_URL}/products/search`,
    BY_TYPE: (type) => `${API_BASE_URL}/products/type/${type}`,
    FILTER: `${API_BASE_URL}/products/filter`,
    BY_CATEGORY: (categoryId) => `${API_BASE_URL}/products/category/${categoryId}`,
    TOP_SELLING: `${API_BASE_URL}/products/top-selling`,
  },
  
  // Categories endpoints
  CATEGORIES: {
    BASE: `${API_BASE_URL}/categories`,
    GET_ALL: `${API_BASE_URL}/categories`,
    GET_DETAIL: (id) => `${API_BASE_URL}/categories/${id}`,
    WITH_PRODUCT_COUNT: `${API_BASE_URL}/categories/with-product-count`,
  },
  
  // Orders endpoints
  ORDERS: {
    CREATE: `${API_BASE_URL}/orders/create`,
    GET_ALL_BY_USER: `${API_BASE_URL}/orders/my-orders`,
    GET_DETAILS: `${API_BASE_URL}/orders/:id`,
    GET_ALL_ADMIN: `${API_BASE_URL}/admin/orders`,
    CANCEL: `${API_BASE_URL}/orders/:id/cancel`,
    CONFIRM_PAYMENT: `${API_BASE_URL}/orders/:id/payment`,
    CONFIRM_DELIVERY: `${API_BASE_URL}/orders/:id/delivery`,
    UPDATE_STATUS: `${API_BASE_URL}/admin/orders/:id`,
  },
  
  // Admin endpoints
  ADMIN: {
    PRODUCTS: `${API_BASE_URL}/admin/products`,
    USERS: `${API_BASE_URL}/admin/users`,
    ORDERS: `${API_BASE_URL}/admin/orders`,
    CATEGORIES: `${API_BASE_URL}/admin/categories`,
    STATISTICS: {
      REVENUE: `${API_BASE_URL}/admin/statistics/revenue`,
      ORDERS: `${API_BASE_URL}/admin/statistics/orders`,
      USERS: `${API_BASE_URL}/admin/statistics/users`,
      PRODUCTS: `${API_BASE_URL}/admin/statistics/products`,
      DAILY_SALES: `${API_BASE_URL}/admin/statistics/daily-sales`
    }
  },
  
  // Cart endpoints
  CART: {
    GET: `${API_BASE_URL}/carts`,
    ADD: `${API_BASE_URL}/carts/add`,
    UPDATE: `${API_BASE_URL}/carts/update`,
    REMOVE: (productId) => `${API_BASE_URL}/carts/remove/${productId}`,
    CLEAR: `${API_BASE_URL}/carts/clear`
  },
  
  // Images endpoints
  IMAGES: {
    UPLOAD: `${API_BASE_URL}/images/upload`,
    GET: `${API_BASE_URL}/images`,  // + image path
  },
  
  // Health check
  HEALTH: `${API_BASE_URL}/health`,
};

export default API_ENDPOINTS;