// filepath: e:\Web ban hang\frontend\src\pages\SignUpPage\SignUpPage.jsx
import React, { useState } from "react";
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from "./style";
import InputForm from "../../components/InputForm/InputForm";
import ButtonComponent from "../../components/ButtonComponent/ButtonComponent";
import { Image, message } from "antd";
import imageLogo from '../../assets/images/anh123.webp';
import { useNavigate } from "react-router-dom";
import * as UserService from '../../services/UserService';
import Loading from "../../components/LoadingComponent/Loading";

const SignUpPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleOnChangeEmail = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (value && !validateEmail(value)) {
      setEmailError('Email không hợp lệ');
    } else {
      setEmailError('');
    }
  };

  const handleSignUp = async () => {
    if (!validateEmail(email)) {
      setEmailError('Email không hợp lệ');
      return;
    }

    if (!email || !password) {
      message.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    setIsLoading(true);
    try {
      const response = await UserService.signupUser({ email, password });
      setIsLoading(false);
      if (response.status === 'OK') {
        message.success('Đăng ký thành công');
        navigate('/sign-in');
      } else {
        message.error(response.message);
      }
    } catch (error) {
      setIsLoading(false);
      message.error(error.message || 'Đăng ký thất bại');
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0, 0, 0, 0.53)', height: '100vh' }}>
      <div style={{ width: '800px', height: '445px', borderRadius: '6px', background: '#fff', display: 'flex' }}>
        <WrapperContainerLeft>
          <h1>Xin chào</h1>
          <p>Đăng ký tài khoản</p>
          <InputForm 
            style={{ marginBottom: '10px' }} 
            placeholder="abc@gmail.com" 
            value={email} 
            onChange={handleOnChangeEmail}
          />
          {emailError && <div style={{ color: 'red', fontSize: '12px', marginBottom: '10px' }}>{emailError}</div>}
          <InputForm style={{ marginBottom: '10px' }} placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Loading isLoading={isLoading}>
            <ButtonComponent
              disabled={!email.length || !password.length || !!emailError}
              onClick={handleSignUp}
              size={50}
              styleButton={{
                background: 'rgb(255, 57, 69)',
                height: '48px',
                width: '100%',
                border: 'none',
                borderRadius: '4px',
                margin: '26px 0 10px'
              }}
              styleTextButton={{ color: 'white', fontSize: '16px', fontWeight: '500' }}
              textButton={"Đăng ký"}
            />
          </Loading>
          <p>Bạn đã có tài khoản? <WrapperTextLight onClick={() => navigate('/sign-in')}> Đăng Nhập </WrapperTextLight></p>
        </WrapperContainerLeft>
        <WrapperContainerRight>
          <Image src={imageLogo} preview={false} alt="Logo" height="203px" width="203px" />
          <h4>Mua sắm tại H21</h4>
        </WrapperContainerRight>
      </div>
    </div>
  );
};

export default SignUpPage;