import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { message } from 'antd';

/**
 * Component bảo vệ các routes dành cho người dùng thông thường
 * Admin không thể truy cập các trang này và sẽ được chuyển hướng về trang admin
 * Ngoại lệ: Admin có thể truy cập trang profile
 */
const UserRoute = ({ children }) => {
  const user = useSelector((state) => state.user);
  const location = useLocation();
  
  // Danh sách các đường dẫn admin được phép truy cập trong khu vực người dùng
  const adminAllowedUserPaths = [
    '/profile-user'
  ];
  
  // Kiểm tra xem user có phải là admin không
  const isAdmin = user?.isAdmin === true || 
                 user?.isAdmin === 1 || 
                 user?.isAdmin === '1';
  
  // Nếu là admin, kiểm tra xem có trong đường dẫn được phép không
  if (user && isAdmin) {
    const currentPath = location.pathname;
    
    // Cho phép admin truy cập trang profile
    if (adminAllowedUserPaths.some(path => currentPath.startsWith(path))) {
      return children;
    }
    
    // Các trang khác sẽ chuyển hướng admin về trang quản trị
    message.info({ 
      content: 'Admin không thể truy cập trang người dùng',
      key: 'user-route-access'
    });
    return <Navigate to="/admin" replace />;
  }
  
  // Nếu không phải admin, hiển thị nội dung bình thường
  return children;
};

export default UserRoute; 