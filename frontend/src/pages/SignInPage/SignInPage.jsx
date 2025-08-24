import React, { useState, useEffect } from "react";
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from "./style";
import InputForm from "../../components/InputForm/InputForm";
import ButtonComponent from "../../components/ButtonComponent/ButtonComponent";
import { Image, message } from "antd";
import imageLogo from '../../assets/images/anh123.webp';
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';
import { useLocation, useNavigate } from "react-router-dom";
import * as UserService from '../../services/UserService';
import { useMutation } from 'react-query';
import Loading from "../../components/LoadingComponent/Loading";
import {jwtDecode} from "jwt-decode";
import { useDispatch, useSelector } from 'react-redux';
import { updateUser, resetUser } from "../../redux/slides/userSlide";
import { resetCart } from "../../redux/slides/orderSlide";

const SignInPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShowPassword, setIsShowPassword] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();

  const mutation = useMutation(
    data => {
      return UserService.loginUser(data);
    },
    {
      onError: (error) => {
        message.error(error?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.');
      }
    }
  );

  const { data, isLoading, isSuccess } = mutation;

  useEffect(() => {
    if (isSuccess && data?.status === "OK") {
      message.success('Đăng nhập thành công');

      // Đảm bảo làm mới user state trước khi đăng nhập
      dispatch(resetUser());
      // Đảm bảo xóa giỏ hàng cũ khi đăng nhập tài khoản mới
      dispatch(resetCart());

      const accessToken = data?.data?.accessToken;
      localStorage.setItem('access_token', accessToken);
      
      if (accessToken) {
        try {
          const decoded = jwtDecode(accessToken);
          
          // Kiểm tra xem người dùng có phải là admin không
          const isAdmin = decoded.isAdmin === true || 
                         decoded.isAdmin === 1 || 
                         decoded.isAdmin === '1';
          
          if (decoded?.id) {
            handleGetProfile(accessToken, isAdmin);
          }
        } catch (error) {
          message.error('Lỗi xác thực token');
          setTimeout(() => navigate('/'), 500);
        }
      } else {
        setTimeout(() => navigate('/'), 500);
      }
    } else if (isSuccess && data?.status === "ERR") {
      message.error(data?.message || 'Đăng nhập thất bại');
    }
  }, [isSuccess]);

  useEffect(() => {
    if (user?.access_token) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGetProfile = async (token, isAdmin) => {
    try {
      UserService.clearProfileCache(); // Xóa cache trước khi lấy thông tin
      
      const res = await UserService.getProfile(token);
      
      if (res?.data) {
        // Chuẩn hóa trường isAdmin để đảm bảo là boolean
        const isAdminValue = Boolean(res.data.isAdmin === true || res.data.isAdmin === 1);
        
        const userData = {
          ...res.data,
          isAdmin: isAdminValue,
          access_token: token
        };
        
        dispatch(updateUser(userData));
        
        // Trực tiếp điều hướng dựa vào quyền admin
        if (isAdminValue) {
          // Thêm flag để tạm thời tắt cảnh báo chuyển hướng admin
          localStorage.setItem('suppress_admin_warning', 'true');
          setTimeout(() => navigate('/admin'), 500);
        } else {
          setTimeout(() => navigate('/'), 500);
        }
      } else {
        throw new Error('Dữ liệu người dùng không hợp lệ');
        setTimeout(() => navigate('/'), 500);
      }
    } catch (error) {
      message.error('Không thể lấy thông tin người dùng');
      setTimeout(() => navigate('/'), 500);
    }
  };

  const handleNavigateSignUp = () => {
    navigate('/sign-up');
  };
  const handleOnchangeEmail = (e) => {
    setEmail(e.target.value);
  };
  const handleOnchangePassword = (e) => {
    setPassword(e.target.value);
  };

  const handleSignIn = () => {
    if (!email || !password) {
      message.error('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }
    
    mutation.mutate({ email, password });
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.53)', height: '100vh' }}>
      <div style={{ display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff' }}>
        <WrapperContainerLeft>
          <h1>Xin chào,</h1>
          <p style={{ fontSize: '13px' }}>Đăng nhập hoặc tạo tài khoản</p>
          <InputForm style={{ marginBottom: '10px' }} placeholder='abc@gmail.com'
            value={email} onChange={handleOnchangeEmail} />
          <div style={{ position: 'relative' }}>
            <span
              onClick={() => setIsShowPassword(!isShowPassword)}
              style={{
                zIndex: 10,
                position: "absolute",
                top: '9px',
                right: '9px'
              }}>
              {isShowPassword ? (<EyeFilled />) : (<EyeInvisibleFilled />)}
            </span>
            <InputForm
              placeholder='password'
              type={isShowPassword ? 'text' : 'password'}
              value={password} onChange={handleOnchangePassword}
            />
          </div>
          {data?.status === 'ERR' && <span style={{ color: 'red', fontSize: '15px' }}>{data?.message}</span>}
          <Loading isLoading={isLoading}>
            <ButtonComponent
              disabled={!email.length || !password.length}
              disable={!email.length || !password.length}
              onClick={handleSignIn}
              size={20}
              styleButton={{ background: 'rgb(255,57,69)', height: '48px', width: '100%', border: 'none', margin: '26px 0 10px' }}
              styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700' }}
              textButton={'Đăng nhập'}
            >
            </ButtonComponent>
          </Loading>
          <WrapperTextLight>Quên mật khẩu?</WrapperTextLight>
          <p style={{ fontSize: '13px' }}>Chưa có tài khoản? <WrapperTextLight onClick={handleNavigateSignUp}>Đăng ký ngay</WrapperTextLight></p>
        </WrapperContainerLeft>
        <WrapperContainerRight>
          <Image src={imageLogo} preview={false} alt='sign in' height='203px' width='203px' />
          <h2>Alway The Best Choice</h2>
        </WrapperContainerRight>
      </div>
    </div>
  );
};

export default SignInPage;