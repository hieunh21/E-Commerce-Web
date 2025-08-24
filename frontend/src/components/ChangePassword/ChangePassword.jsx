import React, { useState } from 'react';
import { Form, Input, Button, message, Card, Space } from 'antd';
import { LockOutlined, KeyOutlined, CheckOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import * as UserService from '../../services/UserService';
import Loading from '../LoadingComponent/Loading';

const StyledCard = styled(Card)`
  width: 100%;
  max-width: 500px;
  margin: 20px auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .ant-card-head {
    background-color: #f0f2f5;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }
`;

const ChangePassword = () => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const user = useSelector((state) => state.user);

  const handleSubmit = async (values) => {
    try {
      setIsLoading(true);
      
      const { currentPassword, newPassword, confirmNewPassword } = values;
      
      // Kiểm tra xác nhận mật khẩu mới
      if (newPassword !== confirmNewPassword) {
        message.error('Mật khẩu mới và xác nhận mật khẩu không khớp');
        setIsLoading(false);
        return;
      }
      
      // Gọi API đổi mật khẩu
      const token = localStorage.getItem('access_token');
      const response = await UserService.changePassword(
        { currentPassword, newPassword, confirmNewPassword },
        token
      );
      
      if (response.status === 'OK') {
        message.success('Đổi mật khẩu thành công');
        form.resetFields();
      } else {
        message.error(response.message || 'Đổi mật khẩu thất bại');
      }
    } catch (error) {
      message.error(error.message || 'Đổi mật khẩu thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StyledCard
      title="Đổi mật khẩu"
      bordered={false}
    >
      <Loading isLoading={isLoading}>
        <Form
          form={form}
          name="changePassword"
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Form.Item
            name="currentPassword"
            label="Mật khẩu hiện tại"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }
            ]}
          >
            <Input.Password 
              prefix={<LockOutlined />} 
              placeholder="Nhập mật khẩu hiện tại" 
            />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới' },
              { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
            ]}
          >
            <Input.Password 
              prefix={<KeyOutlined />} 
              placeholder="Nhập mật khẩu mới" 
            />
          </Form.Item>

          <Form.Item
            name="confirmNewPassword"
            label="Xác nhận mật khẩu mới"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
                },
              }),
            ]}
          >
            <Input.Password 
              prefix={<CheckOutlined />} 
              placeholder="Xác nhận mật khẩu mới" 
            />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'center' }}>
              <Button 
                type="primary" 
                htmlType="submit"
                style={{ background: 'rgb(13, 92, 182)' }}
              >
                Đổi mật khẩu
              </Button>
              <Button 
                onClick={() => form.resetFields()} 
                style={{ marginLeft: '10px' }}
              >
                Hủy
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Loading>
    </StyledCard>
  );
};

export default ChangePassword;