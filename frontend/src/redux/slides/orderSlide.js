import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as CartService from '../../services/CartService';

// Thunk để lấy giỏ hàng từ API
export const fetchUserCart = createAsyncThunk(
  'order/fetchUserCart',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, không gọi API
      if (!accessToken) return { items: [], totalPrice: 0 };
      
      const response = await CartService.getUserCart(accessToken);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể lấy giỏ hàng');
    }
  }
);

// Thunk để thêm sản phẩm vào giỏ hàng qua API
export const addToCartAPI = createAsyncThunk(
  'order/addToCartAPI',
  async (orderItem, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, chỉ thêm vào state
      if (!accessToken) {
        dispatch(addToCart({ orderItem }));
        return;
      }
      
      await CartService.addToCart(orderItem, accessToken);
      // Sau khi thêm thành công, lấy lại giỏ hàng từ API
      return dispatch(fetchUserCart()).unwrap();
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể thêm vào giỏ hàng');
    }
  }
);

// Thunk để cập nhật số lượng sản phẩm trong giỏ hàng
export const updateCartItemAPI = createAsyncThunk(
  'order/updateCartItemAPI',
  async ({ productId, amount }, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, chỉ cập nhật state
      if (!accessToken) {
        dispatch(updateCartItemAmount({ productId, amount }));
        return;
      }
      
      await CartService.updateCartItem(productId, amount, accessToken);
      // Sau khi cập nhật thành công, lấy lại giỏ hàng từ API
      return dispatch(fetchUserCart()).unwrap();
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể cập nhật giỏ hàng');
    }
  }
);

// Thunk để xóa sản phẩm khỏi giỏ hàng
export const removeFromCartAPI = createAsyncThunk(
  'order/removeFromCartAPI',
  async (productId, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, chỉ xóa khỏi state
      if (!accessToken) {
        dispatch(removeFromCart({ productId }));
        return;
      }
      
      await CartService.removeCartItem(productId, accessToken);
      // Sau khi xóa thành công, lấy lại giỏ hàng từ API
      return dispatch(fetchUserCart()).unwrap();
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể xóa sản phẩm khỏi giỏ hàng');
    }
  }
);

// Thunk để xóa toàn bộ giỏ hàng
export const clearCartAPI = createAsyncThunk(
  'order/clearCartAPI',
  async (_, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, chỉ reset state
      if (!accessToken) {
        dispatch(resetCart());
        return;
      }
      
      await CartService.clearCart(accessToken);
      // Sau khi xóa thành công, cập nhật state về trạng thái ban đầu
      dispatch(resetCart());
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể xóa giỏ hàng');
    }
  }
);

// Thunk để xóa giỏ hàng sau khi thanh toán thành công
export const clearCartAfterPayment = createAsyncThunk(
  'order/clearCartAfterPayment',
  async (_, { rejectWithValue, getState, dispatch }) => {
    try {
      const state = getState();
      const accessToken = state.user.access_token;
      
      // Nếu chưa đăng nhập, chỉ reset state
      if (!accessToken) {
        dispatch(resetCart());
        return;
      }
      
      // Xóa giỏ hàng trong database
      await CartService.clearCart(accessToken);
      
      // Xóa giỏ hàng trong Redux store
      dispatch(resetCart());
      
      return { success: true };
    } catch (error) {
      console.error('Lỗi khi xóa giỏ hàng sau thanh toán:', error);
      // Vẫn xóa giỏ hàng trong Redux store để đảm bảo trải nghiệm người dùng
      dispatch(resetCart());
      return rejectWithValue(error.message || 'Lỗi khi xóa giỏ hàng sau thanh toán');
    }
  }
);

const initialState = {
  orderItems: [],
  shippingAddress: {},
  paymentMethod: '',
  totalPrice: 0,
  user: '',
  isPaid: false,
  paidAt: null,
  isDelivered: false,
  completedAt: null,
  isSuccessOrder: false,
  loading: false,
  error: null
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { orderItem } = action.payload;
      const existingProduct = state.orderItems.find(item => item.product === orderItem.product);
      
      if (existingProduct) {
        // Cập nhật số lượng nếu sản phẩm đã tồn tại
        existingProduct.amount += orderItem.amount;
      } else {
        // Thêm sản phẩm mới vào giỏ hàng
        state.orderItems.push(orderItem);
      }
      
      // Cập nhật tổng giá
      state.totalPrice = state.orderItems.reduce(
        (sum, item) => sum + (item.price * item.amount), 
        0
      );
    },
    
    removeFromCart: (state, action) => {
      const { productId } = action.payload;
      state.orderItems = state.orderItems.filter(item => item.product !== productId);
      
      // Cập nhật tổng giá
      state.totalPrice = state.orderItems.reduce(
        (sum, item) => sum + (item.price * item.amount), 
        0
      );
    },
    
    updateCartItemAmount: (state, action) => {
      const { productId, amount } = action.payload;
      const itemToUpdate = state.orderItems.find(item => item.product === productId);
      
      if (itemToUpdate) {
        itemToUpdate.amount = amount;
      }
      
      // Cập nhật tổng giá
      state.totalPrice = state.orderItems.reduce(
        (sum, item) => sum + (item.price * item.amount), 
        0
      );
    },
    
    resetCart: (state) => {
      state.orderItems = [];
      state.totalPrice = 0;
    },
    
    setShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
    },
    
    setPaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
    },
    
    setOrderSuccess: (state, action) => {
      state.isSuccessOrder = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Xử lý fetchUserCart
      .addCase(fetchUserCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserCart.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          // Chuyển đổi dữ liệu từ API sang định dạng của state
          state.orderItems = action.payload.items.map(item => ({
            product: item.product_id,
            name: item.name,
            image: item.image,
            amount: item.amount,
            price: item.discount > 0 ? item.price * (1 - item.discount/100) : item.price,
            discount: item.discount || 0,
            countInStock: item.count_in_stock || 0
          }));
          state.totalPrice = action.payload.totalPrice;
        }
      })
      .addCase(fetchUserCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  addToCart, 
  removeFromCart, 
  updateCartItemAmount, 
  resetCart,
  setShippingAddress,
  setPaymentMethod,
  setOrderSuccess
} = orderSlice.actions;

export default orderSlice.reducer; 