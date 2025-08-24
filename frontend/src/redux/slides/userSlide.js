import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  id: null,
  email: '',
  name: '',
  phone: '',
  address: '',
  avatar: '',
  access_token: '',
  isAdmin: false
};

// Hàm để chuyển đổi giá trị isAdmin thành boolean
const normalizeIsAdmin = (value) => {
  return value === true || value === 1 || value === '1';
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  //reducers là hàm xử lý các hành động của user
  reducers: {
    setUser: (state, action) => {
      const userData = { ...action.payload };
      
      // Chuyển đổi isAdmin thành boolean
      if ('isAdmin' in userData) {
        userData.isAdmin = normalizeIsAdmin(userData.isAdmin);
      }
      
      return { ...state, ...userData };
    },
    resetUser: () => {
      console.log('resetUser called');
      return initialState;
    },
    updateUser: (state, action) => {
      const userData = { ...action.payload };
      
      // Chuyển đổi isAdmin thành boolean
      if ('isAdmin' in userData) {
        userData.isAdmin = normalizeIsAdmin(userData.isAdmin);
      }
      
      return { ...state, ...userData };
    }
  }
});

export const { setUser, resetUser, updateUser } = userSlice.actions;
export default userSlice.reducer;