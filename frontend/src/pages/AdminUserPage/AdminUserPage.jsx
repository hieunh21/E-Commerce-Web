import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Switch, message, Popconfirm, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import * as UserService from '../../services/UserService';
import './style.css';

const { Title } = Typography;
const { confirm } = Modal;

const AdminUserPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const user = useSelector((state) => state.user);

  // Lấy danh sách người dùng
  useEffect(() => {
    fetchUsers();
  }, [pagination.current, pagination.pageSize, searchText]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Kiểm tra token
      if (!user?.access_token) {
        message.error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
        return;
      }
      
      let response;
      
      try {
        if (searchText) {
          response = await UserService.searchUsers(searchText, pagination.current, pagination.pageSize, user.access_token);
        } else {
          response = await UserService.getAllUsers(pagination.current, pagination.pageSize, user.access_token);
        }
        
        if (response.status === 'OK') {
          setUsers(response.data?.data || []);
          setPagination(prev => ({
            ...prev,
            total: response.data?.total || 0
          }));
        } else {
          message.error(response.message || "Không thể tải danh sách người dùng");
        }
      } catch (apiError) {
        if (apiError.response?.status === 401) {
          message.error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
        } else if (apiError.response?.status === 403) {
          message.error('Bạn không có quyền truy cập tính năng này.');
        } else {
          message.error(apiError.message || "Không thể tải danh sách người dùng");
        }
      }
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  // Xử lý chỉnh sửa người dùng
  const handleEditUser = (record) => {
    setCurrentUser(record);
    form.setFieldsValue({
      name: record.name,
      email: record.email,
      phone: record.phone,
      address: record.address,
      isAdmin: record.isAdmin === 1 || record.isAdmin === true
    });
    setIsModalVisible(true);
  };

  // Xử lý xóa người dùng
  const handleDeleteUser = (userId) => {
    confirm({
      title: 'Bạn có chắc chắn muốn xóa người dùng này?',
      icon: <ExclamationCircleOutlined />,
      content: 'Hành động này không thể hoàn tác',
      okText: 'Đồng ý',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          const response = await UserService.deleteUser(userId, user.access_token);
          if (response.status === 'OK') {
            message.success("Xóa người dùng thành công");
            fetchUsers();
          }
        } catch (error) {
          message.error(error.message || "Xóa người dùng thất bại");
        }
      }
    });
  };

  // Xử lý lưu người dùng
  const handleSaveUser = async () => {
    try {
      const values = await form.validateFields();
      
      const userData = {
        ...values,
        isAdmin: values.isAdmin ? 1 : 0
      };

      const response = await UserService.updateUser(
        currentUser.id,
        userData,
        user.access_token
      );
      
      if (response.status === 'OK') {
        message.success("Cập nhật người dùng thành công");
        setIsModalVisible(false);
        fetchUsers();
      }
    } catch (error) {
      message.error(error.message || "Lưu người dùng thất bại");
    }
  };

  // Xử lý thay đổi phân trang
  const handleTableChange = (pagination) => {
    setPagination({
      ...pagination
    });
  };

  // Xử lý tìm kiếm
  const handleSearch = (value) => {
    setSearchText(value);
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
  };

  // Cấu hình cột cho bảng
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      render: (name) => name || 'Chưa cập nhật',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone) => phone || 'Chưa cập nhật',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
      render: (address) => address || 'Chưa cập nhật',
    },
    {
      title: 'Vai trò',
      dataIndex: 'isAdmin',
      key: 'isAdmin',
      width: 100,
      render: (isAdmin) => (
        <span style={{ color: isAdmin ? '#1890ff' : '#52c41a' }}>
          {isAdmin ? 'Admin' : 'Người dùng'}
        </span>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditUser(record)}
            type="primary"
            ghost
            size="small"
          />
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
            disabled={record.id === user?.id}
          >
            <Button 
              icon={<DeleteOutlined />} 
              danger
              size="small"
              disabled={record.id === user?.id}
              title={record.id === user?.id ? "Không thể xóa tài khoản hiện tại" : "Xóa người dùng"}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-user-container">
      <div className="admin-user-header">
        <Title level={3}>Quản lý người dùng</Title>
        <div className="admin-user-search">
          <Input.Search
            placeholder="Tìm kiếm người dùng"
            onSearch={handleSearch}
            style={{ width: 300 }}
            allowClear
          />
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        bordered
        scroll={{ x: 800 }}
      />

      <Modal
        title="Chỉnh sửa thông tin người dùng"
        visible={isModalVisible}
        onOk={handleSaveUser}
        onCancel={() => setIsModalVisible(false)}
        okText="Cập nhật"
        cancelText="Hủy"
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
          >
            <Input placeholder="Nhập tên người dùng" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' }
            ]}
          >
            <Input placeholder="Nhập email" readOnly />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Số điện thoại"
          >
            <Input placeholder="Nhập số điện thoại" />
          </Form.Item>

          <Form.Item
            name="address"
            label="Địa chỉ"
          >
            <Input placeholder="Nhập địa chỉ" />
          </Form.Item>

          <Form.Item
            name="isAdmin"
            label="Quyền Admin"
            valuePropName="checked"
          >
            <Switch checkedChildren="Admin" unCheckedChildren="Người dùng" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUserPage; 