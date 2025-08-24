import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Badge, Col, Avatar, Menu, Button, Space, Input, Dropdown, message } from 'antd';
import { UserOutlined, CaretDownOutlined, ShoppingCartOutlined, LogoutOutlined, ProfileOutlined, SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import { WrapperHeader, WrapperHeaderAccount, WrapperTextHeader, WrapperTextHeaderSmall, WrapperContentPopup } from './style';
import Loading from '../LoadingComponent/Loading';
import * as UserService from '../../services/UserService';
import { resetUser } from '../../redux/slides/userSlide';
import { resetCart } from '../../redux/slides/orderSlide';
import Logo from '../../assets/images/anh123.webp';
import { clearCartAPI } from '../../redux/slides/orderSlide';

const { Search } = Input;

const HeaderComponent = ({ isHiddenSearch = false, isHiddenCart = false, isAdminHeader = false, onSearch }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.user);
  const order = useSelector((state) => state.order);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState('');
  const [userAvatar, setUserAvatar] = useState('');
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    setUserName(user?.name || user?.email);
    setUserAvatar(user?.avatar);
  }, [user]);

  // Lấy từ khóa tìm kiếm từ URL khi component được tải
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const keyword = searchParams.get('keyword');
    if (keyword) {
      setSearchValue(keyword);
    }
  }, [location.search]);

  const handleNavigateLogin = () => {
    navigate('/sign-in');
  };

  const handleNavigateMain = () => {
    navigate('/');
  };

  const handleNavigateProfile = () => {
    navigate('/profile-user');
  };

  const handleNavigateMyOrders = () => {
    navigate('/my-order');
  };

  const handleLogout = () => {
    // Xóa token
    UserService.logoutUser();
    // Reset user state trong Redux
    dispatch(resetUser());
    // Reset giỏ hàng trong Redux để không còn giỏ hàng của người dùng trước
    dispatch(resetCart());
    // Điều hướng về trang chủ
    navigate('/');
  };

  const handleClearCart = () => {
    dispatch(clearCartAPI())
      .unwrap()
      .then(() => {
        message.success('Đã xóa tất cả sản phẩm trong giỏ hàng');
      })
      .catch(error => {
        message.error('Không thể xóa giỏ hàng');
      });
  };

  const handleSearch = (value) => {
    if (onSearch) {
      // Nếu có prop onSearch được truyền vào, sử dụng nó
      onSearch(value);
    } else {
      // Sử dụng xử lý tìm kiếm mặc định
      if (value.trim()) {
        navigate(`/?keyword=${encodeURIComponent(value.trim())}`);
      } else {
        navigate('/');
      }
    }
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: 'Thông tin tài khoản',
      icon: <ProfileOutlined />,
      onClick: handleNavigateProfile
    },
    {
      key: 'my-orders',
      label: 'Đơn hàng của tôi',
      icon: <ShoppingCartOutlined />,
      onClick: handleNavigateMyOrders
    },
    ...(user?.isAdmin || user?.isAdmin === 1 || user?.isAdmin === '1' ? [{
      key: 'admin',
      label: 'Quản lý hệ thống',
      onClick: () => {
        navigate('/admin');
      }
    }] : []),
    {
      type: 'divider'
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      onClick: handleLogout
    }
  ];

  const cartMenuItems = [
    {
      key: 'viewCart',
      label: 'Xem giỏ hàng',
      icon: <ShoppingCartOutlined />,
      onClick: () => navigate('/order')
    },
    {
      key: 'clearCart',
      label: 'Xóa giỏ hàng',
      icon: <DeleteOutlined />,
      onClick: handleClearCart,
      danger: true
    }
  ];

  const backgroundcolor = isAdminHeader ? '#001529' : '#001529';

  return (
    <div style={{ width: '100%', background: backgroundcolor, display: 'flex', justifyContent: 'center' }}>
      <WrapperHeader style={{ background: backgroundcolor, justifyContent: isAdminHeader ? 'space-between' : 'unset' }} gutter={16}>
        <Col span={5}>
          <WrapperTextHeader>
            <div onClick={handleNavigateMain} style={{ width: '130px', display: 'flex', flexDirection: "column", cursor: 'pointer' }}>
              <img src={Logo} width={90} height={50} alt="Logo" />HomePage
            </div>
          </WrapperTextHeader>
        </Col>
        
        {!isHiddenSearch && (
          <Col span={13}>
            <Search
              placeholder="Tìm kiếm sản phẩm..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
              size="large"
              allowClear
              style={{ width: '100%' }}
            />
          </Col>
        )}
        
        <Col span={6} style={{ display: "flex", gap: '30px', alignItems: 'center', justifyContent: 'flex-end' }}>
          <Loading isLoading={loading}>
            <WrapperHeaderAccount>
              {user?.access_token ? (
                <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
                  <Space style={{ cursor: 'pointer' }}>
                    {userAvatar ? (
                      <Avatar src={userAvatar} size="large" />
                    ) : (
                      <Avatar icon={<UserOutlined />} size="large" />
                    )}
                    <span style={{ color: '#fff' }}>{userName}</span>
                    <CaretDownOutlined style={{ color: '#fff' }} />
                  </Space>
                </Dropdown>
              ) : (
                <Button 
                  type="text" 
                  icon={<UserOutlined />} 
                  onClick={handleNavigateLogin}
                  style={{ color: '#fff' }}
                >
                  <WrapperTextHeaderSmall>Đăng nhập / Đăng ký</WrapperTextHeaderSmall>
                </Button>
              )}
            </WrapperHeaderAccount>
          </Loading>
          
          {!isHiddenCart && (
            <div>
              <Dropdown 
                menu={{ items: cartMenuItems }} 
                trigger={['click']} 
                placement="bottomRight"
                disabled={!order?.orderItems?.length}
              >
                <Button 
                  type="text" 
                  style={{ color: '#fff' }}
                >
                  <Badge count={order?.orderItems?.length || 0}>
                    <ShoppingCartOutlined style={{ fontSize: '24px', color: '#fff' }} />
                  </Badge>
                  <WrapperTextHeaderSmall>Giỏ hàng</WrapperTextHeaderSmall>
                </Button>
              </Dropdown>
            </div>
          )}
        </Col>
      </WrapperHeader>
    </div>
  );
};

export default HeaderComponent;