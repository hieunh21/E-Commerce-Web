import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent';
import InputForm from '../../components/InputForm/InputForm';
import { WrapperContentProfile, WrapperHeader, WrapperInput, WrapperLabel, WrapperUploadFile } from './style';
import Loading from '../../components/LoadingComponent/Loading';
import { Button, message, Divider, Tabs } from 'antd';
import { UploadOutlined, ShoppingCartOutlined, LockOutlined } from '@ant-design/icons';
import { getBase64 } from '../../utils';
import * as UserService from '../../services/UserService';
import { updateUser } from '../../redux/slides/userSlide';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import ChangePassword from '../../components/ChangePassword/ChangePassword';

const { TabPane } = Tabs;

const ProfilePage = () => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [avatar, setAvatar] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const testEmail = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;
  const ischeckEmail = testEmail.test(email);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const response = await UserService.getProfile(token);
          const userData = response.data;
          setEmail(userData.email);
          setName(userData.name);
          setPhone(userData.phone);
          setAddress(userData.address);
          setAvatar(userData.avatar);
        } catch (error) {
          message.error('Lỗi khi lấy thông tin người dùng');
        }
      }
    };

    fetchProfile();
  }, []);

  const handleOnchangeEmail = (e) => {
    setEmail(e.target.value);
  };
  const handleOnchangeName = (e) => {
    setName(e.target.value);
  };
  const handleOnchangePhone = (e) => {
    setPhone(e.target.value);
  };
  const handleOnchangeAddress = (e) => {
    setAddress(e.target.value);
  };

  const handleOnchangeAvatar = async ({ fileList }) => {
    const file = fileList[0];
    if (file.size > 2 * 1024 * 1024) { // Giới hạn kích thước tệp là 2MB
      message.error('Kích thước tệp quá lớn. Vui lòng chọn tệp nhỏ hơn 2MB.');
      return;
    }
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setAvatar(file.preview);
  };

  const handleUpdate = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('access_token');
    const data = { name, phone, address, avatar };
    try {
      const response = await UserService.updateProfile(data, token);
      dispatch(updateUser(response.data));
      message.success('Cập nhật thành công');
    } catch (error) {
      message.error('Cập nhật thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewOrders = () => {
    navigate('/my-order');
  };

  return (
    <>
      <HeaderComponent />
      <div style={{ width: '1270px', margin: '0 auto', padding: '20px 0' }}>
        <WrapperHeader>Thông tin tài khoản</WrapperHeader>
        <Tabs defaultActiveKey="1">
          <TabPane 
            tab={<span><i className="fas fa-user"></i> Thông tin cá nhân</span>} 
            key="1"
          >
            <Loading isLoading={isLoading}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <WrapperContentProfile>
                  <WrapperInput>
                    <WrapperLabel htmlFor="name">Họ tên</WrapperLabel>
                    <InputForm style={{ width: '300px' }} id="name" value={name} onChange={handleOnchangeName} />
                  </WrapperInput>
                  <WrapperInput>
                    <WrapperLabel htmlFor="email">Email</WrapperLabel>
                    <InputForm style={{ width: '300px' }} id="email" value={email} onChange={handleOnchangeEmail} />
                  </WrapperInput>
                  <WrapperInput>
                    <WrapperLabel htmlFor="phone">Số điện thoại</WrapperLabel>
                    <InputForm style={{ width: '300px' }} id="phone" value={phone} onChange={handleOnchangePhone} />
                  </WrapperInput>
                  <WrapperInput>
                    <WrapperLabel htmlFor="avatar">Ảnh đại diện</WrapperLabel>
                    <WrapperUploadFile onChange={handleOnchangeAvatar} maxCount={1}>
                      <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
                    </WrapperUploadFile>
                    {avatar && (
                      <img
                        src={avatar}
                        style={{
                          height: '60px',
                          width: '60px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                        alt="avatar"
                      />
                    )}
                  </WrapperInput>
                  <WrapperInput>
                    <WrapperLabel htmlFor="address">Địa chỉ</WrapperLabel>
                    <InputForm style={{ width: '300px' }} id="address" value={address} onChange={handleOnchangeAddress} />
                  </WrapperInput>
                  <div style={{ display: 'flex', width: '100%', flexDirection: 'column' }}>
                    <ButtonComponent
                      disabled={!ischeckEmail}
                      onClick={handleUpdate}
                      size={20}
                      styleButton={{ background: 'rgb(13, 92, 182)', height: '40px', width: '30%', borderRadius: '4px', alignSelf: 'center', margin: '20px 0' }}
                      styleTextButton={{ color: 'white', fontSize: '15px', fontWeight: '700' }}
                      textButton={'Cập nhật'}
                    />
                  </div>
                  
                  <Divider style={{ margin: '20px 0' }} />
                  
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <Button 
                      type="primary" 
                      icon={<ShoppingCartOutlined />} 
                      size="large"
                      onClick={handleViewOrders}
                      style={{ background: 'rgb(255, 57, 69)' }}
                    >
                      Xem đơn hàng của tôi
                    </Button>
                  </div>
                </WrapperContentProfile>
              </div>
            </Loading>
          </TabPane>
          <TabPane 
            tab={<span><LockOutlined /> Đổi mật khẩu</span>} 
            key="2"
          >
            <ChangePassword />
          </TabPane>
        </Tabs>
      </div>
    </>
  );
};

export default ProfilePage;