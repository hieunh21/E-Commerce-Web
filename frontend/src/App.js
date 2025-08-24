import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import HomePage from './pages/HomePage/HomePage';
import SignInPage from './pages/SignInPage/SignInPage';
import SignUpPage from './pages/SignUpPage/SignUpPage';
import ProfilePage from './pages/Profile/ProfilePage';
import ProductDetailsPage from './pages/ProductDetailsPage/ProductDetailsPage';
import TypeProductPage from './pages/TypeProductPage/TypeProductPage';
import CategoryProductPage from './pages/CategoryProductPage/CategoryProductPage';
import OrderPage from './pages/OrderPage/OrderPage';
import OrderSuccessPage from './pages/OrderSuccessPage/OrderSuccessPage';
import MyOrder from './pages/MyOrder/MyOrder';
import DetailsOrderPage from './pages/DetailsOrderPage/DetailsOrderPage';
import PaymentPage from './pages/PaymentPage/PaymentPage';
import AdminPage from './pages/AdminPage/AdminPage';
import AdminProductPage from './pages/AdminProductPage/AdminProductPage';
import AdminUserPage from './pages/AdminUserPage/AdminUserPage';
import AdminOrderPage from './pages/AdminOrderPage/AdminOrderPage';
import AdminCategoryPage from './pages/AdminCategoryPage/AdminCategoryPage';
import AdminStatsPage from './pages/AdminStatsPage';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';
import AdminRoute from './components/AdminRoute';
import UserRoute from './components/UserRoute';
import AdminAccessControl from './components/AdminRoute/AdminAccessControl';
import * as UserService from './services/UserService';
import { updateUser } from './redux/slides/userSlide';
import { fetchUserCart } from './redux/slides/orderSlide';
import AdminCommentPage from './pages/AdminCommentPage/AdminCommentPage';

// Biến để theo dõi trạng thái khởi tạo
let appInitialized = false;

const App = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);

  useEffect(() => {
    // Chỉ khởi tạo một lần khi ứng dụng khởi động
    if (appInitialized || user?.id) {
      return;
    }
    
    appInitialized = true;
    
    // Kiểm tra token trong localStorage khi ứng dụng khởi động
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Kiểm tra xem token có hết hạn chưa
        if (decoded.exp && decoded.exp * 1000 > Date.now()) {
          // Token còn hiệu lực, lấy thông tin user
          handleGetUserDetails(token);
        } else {
          // Token hết hạn, xóa khỏi localStorage
          UserService.logoutUser();
        }
      } catch (error) {
        UserService.logoutUser();
      }
    }
  }, [dispatch, user]);

  // Tải giỏ hàng khi người dùng đã đăng nhập
  useEffect(() => {
    if (user?.access_token) {
      // Nếu có token, tải giỏ hàng từ server
      dispatch(fetchUserCart());
    }
  }, [user?.access_token, dispatch]);

  const handleGetUserDetails = async (token) => {
    try {
      const response = await UserService.getProfile(token);
      if (response.data) {
        // Xử lý thông tin isAdmin từ response
        const isAdmin = response.data.isAdmin === true || 
                       response.data.isAdmin === 1 || 
                       response.data.isAdmin === '1';
        
        // Cập nhật Redux store với dữ liệu đã chuẩn hóa
        dispatch(updateUser({ 
          ...response.data, 
          isAdmin: isAdmin,  // Đảm bảo isAdmin lưu dưới dạng boolean trong Redux
          access_token: token 
        }));
      }
    } catch (error) {
      UserService.logoutUser();
    }
  };

  return (
    <Router>
      {/* AdminAccessControl kiểm soát việc admin truy cập các trang không được phép */}
      <AdminAccessControl />
      
      <Routes>
        {/* Routes công khai */}
        <Route path="/" element={<HomePage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        
        {/* Trang profile có thể truy cập bởi cả người dùng thường và admin */}
        <Route path="/profile-user" element={<ProfilePage />} />
        
        <Route path="/product-details/:id" element={<ProductDetailsPage />} />
        <Route path="/type/:type" element={<TypeProductPage />} />
        <Route path="/category/:categoryId" element={<CategoryProductPage />} />
        <Route path="/order" element={
          <UserRoute>
            <OrderPage />
          </UserRoute>
        } />
        <Route path="/payment" element={
          <UserRoute>
            <PaymentPage />
          </UserRoute>
        } />
        <Route path="/order-success" element={
          <UserRoute>
            <OrderSuccessPage />
          </UserRoute>
        } />
        <Route path="/my-order" element={
          <UserRoute>
            <MyOrder />
          </UserRoute>
        } />
        <Route path="/details-order/:id" element={
          <UserRoute>
            <DetailsOrderPage />
          </UserRoute>
        } />
        
        {/* Routes Admin - sử dụng AdminRoute component mới */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        }>
          {/* Nested routes for admin */}
          <Route index element={<AdminProductPage />} />
          <Route path="products" element={<AdminProductPage />} />
          <Route path="users" element={<AdminUserPage />} />
          <Route path="orders" element={<AdminOrderPage />} />
          <Route path="categories" element={<AdminCategoryPage />} />
          <Route path="comments" element={<AdminCommentPage />} />
          <Route path="statistics" element={<AdminStatsPage />} />
        </Route>
        
        {/* 404 Page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default App;