import React, { useState } from 'react';
import { Layout, Menu, Typography, Avatar, Dropdown, Button } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  LogoutOutlined,
  CommentOutlined,
  PieChartOutlined
} from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { resetUser } from '../../redux/slides/userSlide';
import { resetCart } from '../../redux/slides/orderSlide';
import * as UserService from '../../services/UserService';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const AdminPage = () => {
  const [collapsed, setCollapsed] = useState(false);
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Xử lý đăng xuất
  const handleLogout = () => {
    // Xóa token khỏi localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    
    // Xóa cache profile trong UserService
    UserService.logoutUser();
    
    // Reset thông tin người dùng trong Redux store
    dispatch(resetUser());
    
    // Reset giỏ hàng để không còn giỏ hàng của người dùng trước
    dispatch(resetCart());
    
    // Chuyển hướng về trang chủ
    navigate('/');
  };

  // Lấy key hiện tại từ đường dẫn
  const getSelectedKey = (path) => {
    if (path === '/admin' || path === '/admin/products') return '1';
    if (path === '/admin/users') return '2';
    if (path === '/admin/orders') return '3';
    if (path === '/admin/categories') return '4';
    if (path === '/admin/comments') return '5';
    if (path === '/admin/statistics') return '6';
    return '1'; // Mặc định
  };

  // Menu items for admin
  const menuItems = [
    {
      key: '1',
      icon: <ShoppingOutlined />,
      label: 'Quản lý sản phẩm',
      onClick: () => navigate('/admin/products')
    },
    {
      key: '2',
      icon: <UserOutlined />,
      label: 'Quản lý người dùng',
      onClick: () => navigate('/admin/users')
    },
    {
      key: '3',
      icon: <ShoppingCartOutlined />,
      label: 'Quản lý đơn hàng',
      onClick: () => navigate('/admin/orders')
    },
    {
      key: '4',
      icon: <DashboardOutlined />,
      label: 'Quản lý danh mục',
      onClick: () => navigate('/admin/categories')
    },
    {
      key: '5',
      icon: <CommentOutlined />,
      label: 'Quản lý bình luận',
      onClick: () => navigate('/admin/comments')
    },
    {
      key: '6',
      icon: <PieChartOutlined />,
      label: 'Thống kê',
      onClick: () => navigate('/admin/statistics')
    }
  ];

  // User dropdown menu
  const userMenu = {
    items: [
      {
        key: '1',
        label: 'Thông tin tài khoản',
        icon: <UserOutlined />,
        onClick: () => navigate('/profile-user')
      },
      {
        key: '2',
        label: 'Đăng xuất',
        icon: <LogoutOutlined />,
        onClick: handleLogout
      }
    ]
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div 
          style={{ 
            height: 32, 
            margin: 16, 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Title level={4} style={{ color: 'white', margin: 0 }}>
            {collapsed ? 'Admin' : 'Trang quản trị'}
          </Title>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={[getSelectedKey(location.pathname)]}
          selectedKeys={[getSelectedKey(location.pathname)]}
          items={menuItems}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'all 0.2s' }}>
        <Header
          style={{
            padding: 0,
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: 16,
            paddingRight: 16,
            position: 'sticky',
            top: 0,
            zIndex: 1,
            boxShadow: '0 1px 4px rgba(0,21,41,.08)'
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: '16px',
              width: 64,
              height: 64,
            }}
          />
          <Dropdown menu={userMenu} placement="bottomRight">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: 8 }}>Xin chào, {user.name}</span>
              <Avatar icon={<UserOutlined />} />
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: '#fff',
            borderRadius: 4
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminPage;