import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Space, Modal, Form, Input, Upload, message, Popconfirm, 
  Tooltip, Image, Empty, Spin, Row, Col
} from 'antd';
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, 
  UploadOutlined, ExclamationCircleOutlined, SearchOutlined, ReloadOutlined 
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import * as CategoryService from '../../services/CategoryService';
import { formatImageUrl } from '../../utils';
import axios from 'axios';
import API_ENDPOINTS from '../../config/api';

const AdminCategory = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('Thêm danh mục mới');
  const [modalType, setModalType] = useState('create'); // 'create' hoặc 'edit'
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();
  const [imageUrl, setImageUrl] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [keepImage, setKeepImage] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: false,
  });

  const user = useSelector((state) => state.user);
  const token = user.access_token;

  // Lấy danh sách danh mục khi component được load
  useEffect(() => {
    fetchCategories();
  }, []);

  // Lọc danh mục mỗi khi searchText thay đổi
  useEffect(() => {
    filterCategories();
  }, [searchText, categories]);

  // Lọc danh mục theo text search
  const filterCategories = () => {
    if (!searchText.trim()) {
      setFilteredCategories(categories);
      setPagination(prev => ({
        ...prev,
        total: categories.length
      }));
      return;
    }

    const filtered = categories.filter(category => {
      const lowerCaseSearchText = searchText.toLowerCase();
      
      // Tìm theo ID hoặc tên danh mục
      return (
        (category.id && category.id.toString().includes(lowerCaseSearchText)) ||
        (category.name && category.name.toLowerCase().includes(lowerCaseSearchText))
      );
    });

    setFilteredCategories(filtered);
    setPagination(prev => ({
      ...prev,
      total: filtered.length,
      current: 1 // Reset về trang 1 khi lọc
    }));
  };

  // Lấy danh sách danh mục từ API
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await CategoryService.getCategoriesWithProductCount();
      if (response.status === 'OK') {
        setCategories(response.data);
        setFilteredCategories(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.length
        }));
      }
    } catch (error) {
      message.error('Không thể lấy danh sách danh mục');
    } finally {
      setLoading(false);
    }
  };

  // Xử lý khi thay đổi trang
  const handleTableChange = (pagination, filters, sorter) => {
    setPagination(pagination);
  };

  // Xử lý tìm kiếm
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);
  };

  // Reset bộ lọc
  const handleResetSearch = () => {
    setSearchText('');
  };

  // Mở modal thêm danh mục mới
  const showCreateModal = () => {
    setModalType('create');
    setModalTitle('Thêm danh mục mới');
    setEditingCategory(null);
    setImageUrl(null);
    setImageFile(null);
    setKeepImage(true);
    form.resetFields();
    setModalVisible(true);
  };

  // Mở modal chỉnh sửa danh mục
  const showEditModal = (category) => {
    setModalType('edit');
    setModalTitle('Chỉnh sửa danh mục');
    setEditingCategory(category);
    setImageUrl(category.image);
    setImageFile(null);
    setKeepImage(true);
    form.setFieldsValue({
      name: category.name
    });
    setModalVisible(true);
  };

  // Đóng modal
  const handleCancel = () => {
    setModalVisible(false);
  };

  // Xử lý tải ảnh lên Cloudinary
  const handleCustomRequest = async ({ file, onSuccess, onError, onProgress }) => {
    try {
      setUploadLoading(true);
      const formData = new FormData();
      formData.append('image', file);
      // Chỉ định folder categories cho ảnh danh mục
      formData.append('folder', 'categories');
      
      // Log thông tin
      
      // Upload ảnh lên server
      const response = await axios.post(
        API_ENDPOINTS.IMAGES.UPLOAD, 
        formData, 
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress({ percent: percentCompleted });
          }
        }
      );
      
      // Kiểm tra kết quả
      if (response.data && response.data.status === 'OK') {
        // Đảm bảo lấy đúng URL từ response
        const imageUrl = response.data.data.url;
        
        // Lưu URL ảnh đã uploaded
        setImageUrl(imageUrl);
        setImageFile(file);
        setKeepImage(false);
        
        message.success(`${file.name} đã được tải lên thành công!`);
        onSuccess(response, file);
      } else {
        message.error(response.data.message || 'Upload ảnh thất bại');
        onError(new Error('Upload failed'));
      }
    } catch (error) {
      message.error('Lỗi khi tải ảnh lên: ' + (error.response?.data?.message || error.message));
      onError(error);
    } finally {
      setUploadLoading(false);
    }
  };

  // Xử lý khi submit form
  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();
      
      // Tạo FormData để gửi dữ liệu
      const formData = new FormData();
      formData.append('name', values.name);
      
      // Sử dụng URL ảnh đã upload thay vì gửi file lên lại
      if (imageUrl) {
        formData.append('imageUrl', imageUrl);
      }
      
      // Flag cho biết đã có sẵn URL ảnh từ Cloudinary
      formData.append('isCloudinaryUrl', 'true');
      
      if (modalType === 'edit') {
        formData.append('keepImage', keepImage.toString());
        await CategoryService.updateCategory(editingCategory.id, formData, token);
        message.success('Cập nhật danh mục thành công');
      } else {
        await CategoryService.createCategory(formData, token);
        message.success('Tạo danh mục thành công');
      }
      
      setModalVisible(false);
      fetchCategories();
    } catch (error) {
      message.error(error.message || 'Đã xảy ra lỗi, vui lòng thử lại');
    }
  };

  // Xử lý xóa danh mục
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await CategoryService.deleteCategory(id, token);
      message.success('Xóa danh mục thành công');
      fetchCategories();
    } catch (error) {
      message.error(error.message || 'Không thể xóa danh mục');
    } finally {
      setLoading(false);
    }
  };

  // Config cho upload ảnh
  const uploadProps = {
    name: 'image',
    multiple: false,
    maxCount: 1,
    accept: 'image/*',
    showUploadList: false,
    customRequest: handleCustomRequest,
    onChange: (info) => {
      if (info.file.status === 'error') {
        message.error(`${info.file.name} upload thất bại.`);
      }
    }
  };

  // Cấu hình cột cho bảng
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Tên danh mục',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Hình ảnh',
      dataIndex: 'image',
      key: 'image',
      render: (image) => 
        image ? (
          <Image 
            src={formatImageUrl(image)} 
            alt="Hình ảnh danh mục"
            width={80}
            height={80}
            style={{ objectFit: 'contain' }} 
          />
        ) : (
          <Empty 
            image={Empty.PRESENTED_IMAGE_SIMPLE} 
            description="Không có ảnh"
            style={{ margin: 0 }}
          />
        ),
    },
    {
      title: 'Số sản phẩm',
      dataIndex: 'product_count',
      key: 'product_count',
      width: 120,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Chỉnh sửa">
            <Button 
              type="primary" 
              icon={<EditOutlined />} 
              size="small" 
              onClick={() => showEditModal(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Popconfirm
              title="Xóa danh mục"
              description="Bạn có chắc chắn muốn xóa danh mục này?"
              onConfirm={() => handleDelete(record.id)}
              okText="Xóa"
              cancelText="Hủy"
              icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
            >
              <Button 
                danger 
                icon={<DeleteOutlined />} 
                size="small" 
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>Quản lý danh mục sản phẩm</h2>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={showCreateModal}
        >
          Thêm danh mục
        </Button>
      </div>

      {/* Thanh tìm kiếm */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Input
            placeholder="Tìm kiếm theo tên hoặc ID danh mục"
            value={searchText}
            onChange={handleSearch}
            prefix={<SearchOutlined />}
            allowClear
          />
        </Col>
        <Col>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={handleResetSearch}
            title="Đặt lại bộ lọc"
          >
            Đặt lại
          </Button>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={filteredCategories}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={handleTableChange}
      />

      <Modal
        title={modalTitle}
        open={modalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="back" onClick={handleCancel}>
            Hủy
          </Button>,
          <Button key="submit" type="primary" onClick={handleSubmit}>
            {modalType === 'create' ? 'Tạo mới' : 'Cập nhật'}
          </Button>,
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          name="categoryForm"
        >
          <Form.Item
            name="name"
            label="Tên danh mục"
            rules={[
              {
                required: true,
                message: 'Vui lòng nhập tên danh mục!',
              },
            ]}
          >
            <Input placeholder="Nhập tên danh mục" />
          </Form.Item>

          <Form.Item
            label="Hình ảnh"
            extra="Chọn ảnh đại diện cho danh mục"
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />} loading={uploadLoading}>
                {uploadLoading ? 'Đang tải lên...' : 'Chọn ảnh'}
              </Button>
            </Upload>
          </Form.Item>

          {imageUrl && (
            <div style={{ marginTop: 8 }}>
              <img
                src={formatImageUrl(imageUrl)}
                alt="Preview"
                style={{ maxWidth: '100%', maxHeight: '200px' }}
              />
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default AdminCategory;
