import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../../redux/slides/userSlide';
import * as UserService from '../../services/UserService';
import { message } from 'antd';

// Component bảo vệ routes cho admin
const AdminRoute = ({ children }) => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      // Nếu không có user trong store, chuyển hướng đến trang đăng nhập
      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      // Kiểm tra xem user có quyền admin từ Redux store không
      const isUserAdmin = user.isAdmin === true || 
                          user.isAdmin === 1 || 
                          user.isAdmin === '1';
      
      if (isUserAdmin) {
        setIsAdmin(true);
        setLoading(false);
      } else {
        // Chỉ gọi API nếu không có quyền admin trong Redux store
        try {
          const token = localStorage.getItem('access_token');
          if (token) {
            const response = await UserService.getProfile(token);
            if (response.data) {
              // Xử lý thông tin isAdmin từ API
              const freshIsAdmin = response.data.isAdmin === true || 
                                  response.data.isAdmin === 1 || 
                                  response.data.isAdmin === '1';
              
              // Cập nhật Redux store với dữ liệu mới
              dispatch(updateUser({ 
                ...response.data, 
                isAdmin: freshIsAdmin, // Lưu dưới dạng boolean
                access_token: token 
              }));
              
              // Cập nhật state dựa trên dữ liệu mới
              setIsAdmin(freshIsAdmin);
              
              if (!freshIsAdmin) {
                message.error('Bạn không có quyền truy cập trang admin');
              }
            }
          }
        } catch (error) {
          localStorage.removeItem('access_token');
          setIsAdmin(false);
          message.error('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
        }
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, [user?.id]); // Chỉ chạy lại khi user.id thay đổi

  if (loading) {
    return <div>Đang kiểm tra quyền admin...</div>;
  }

  if (!user || !user.id) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute; 