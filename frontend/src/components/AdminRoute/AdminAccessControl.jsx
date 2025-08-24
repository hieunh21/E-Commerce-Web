import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { message } from 'antd';

/**
 * Component kiểm soát quyền truy cập của admin trên toàn ứng dụng
 * Admin sẽ chỉ có thể truy cập các trang quản lý được cho phép
 */
const AdminAccessControl = () => {
  const user = useSelector((state) => state.user);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Danh sách các đường dẫn admin được phép truy cập
  const adminAllowedPaths = [
    '/admin',
    '/admin/products',
    '/admin/users',
    '/admin/orders',
    '/admin/categories',
    '/profile-user',
    '/sign-out'
  ];
  
  // Danh sách đường dẫn hệ thống cho phép tất cả người dùng truy cập
  const publicPaths = [
    '/sign-in',
    '/sign-out',
    '/404'
  ];
  
  useEffect(() => {
    // Kiểm tra xem user có phải là admin không
    const isAdmin = user?.isAdmin === true || 
                   user?.isAdmin === 1 || 
                   user?.isAdmin === '1';
    
    // Nếu là admin, kiểm tra đường dẫn hiện tại
    if (user && isAdmin) {
      const currentPath = location.pathname;
      
      // Kiểm tra flag tạm thời tắt cảnh báo (được đặt khi admin đăng nhập)
      const suppressWarning = localStorage.getItem('suppress_admin_warning') === 'true';
      
      // Nếu truy cập trang admin, xóa flag
      if (currentPath.startsWith('/admin')) {
        localStorage.removeItem('suppress_admin_warning');
      }
      
      // Nếu admin đang cố truy cập đường dẫn không được phép
      if (!adminAllowedPaths.some(path => currentPath.startsWith(path)) && 
          !publicPaths.includes(currentPath)) {
        
        // Chuyển hướng về trang admin
        navigate('/admin');
        
        // Chỉ hiển thị cảnh báo nếu không có flag tạm thời tắt cảnh báo
        if (!suppressWarning) {
          message.warning({ 
            content: 'Admin chỉ có thể truy cập trang quản lý',
            key: 'admin-access-control'
          });
        } else {
          // Xóa flag sau khi đã sử dụng
          localStorage.removeItem('suppress_admin_warning');
        }
      }
    }
  }, [location.pathname, user]);
  
  // Component này không render gì, chỉ xử lý logic điều hướng
  return null;
};

export default AdminAccessControl; 