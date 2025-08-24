import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Typography, Tag, Popconfirm, message, Input, Select, DatePicker, Form, Row, Col, Card } from 'antd';
import { DeleteOutlined, SearchOutlined, ReloadOutlined, StarFilled } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import moment from 'moment';
import 'moment/locale/vi';
import * as CommentService from '../../services/CommentService';
import * as ProductService from '../../services/ProductService';

moment.locale('vi');

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const AdminCommentPage = () => {
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchForm] = Form.useForm();
  const [searchParams, setSearchParams] = useState({});
  const user = useSelector((state) => state.user);

  useEffect(() => {
    fetchProducts();
    fetchComments(1, pagination.pageSize);
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await ProductService.getAllProducts();
      if (response.status === 'OK') {
        // Ensure products data is an array
        if (response.data && response.data.data) {
          setProducts(response.data.data);
        } else if (Array.isArray(response.data)) {
          setProducts(response.data);
        } else {
         
          setProducts([]);
        }
      } else {
      
        setProducts([]);
      }
    } catch (error) {
     
      message.error('Không thể tải danh sách sản phẩm');
      setProducts([]);
    }
  };

  const fetchComments = async (page, pageSize, params = {}) => {
    try {
      setLoading(true);
      
      // Nếu không có tham số tìm kiếm, gọi API lấy tất cả bình luận
      if (Object.keys(params).length === 0) {
        const response = await CommentService.getAllComments(
          user.access_token,
          page,
          pageSize
        );
        
        if (response.status === 'OK') {
          setComments(response.data);
          setPagination({
            ...pagination,
            current: page,
            pageSize: pageSize,
            total: response.pagination.total
          });
        } else {
          message.error(response.message || 'Không thể tải danh sách bình luận');
        }
      } else {
        // Nếu có tham số tìm kiếm, gọi API tìm kiếm bình luận
        const searchResponse = await CommentService.searchComments(
          user.access_token,
          {
            ...params,
            page,
            limit: pageSize
          }
        );
        
        if (searchResponse.status === 'OK') {
          setComments(searchResponse.data);
          setPagination({
            ...pagination,
            current: page,
            pageSize: pageSize,
            total: searchResponse.pagination.total
          });
        } else {
          message.error(searchResponse.message || 'Không thể tìm kiếm bình luận');
        }
      }
    } catch (error) {
      
      message.error('Không thể tải danh sách bình luận');
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (pagination) => {
    fetchComments(pagination.current, pagination.pageSize, searchParams);
  };

  const handleSearch = (values) => {
    const { keyword, productId, dateRange } = values;
    
    const params = {};
    
    if (keyword) {
      params.keyword = keyword;
    }
    
    if (productId) {
      params.productId = productId;
    }
    
    if (dateRange && dateRange[0] && dateRange[1]) {
      // Make sure both dates are treated as local dates with proper day boundaries
      // Force the start date to beginning of day in local time
      const startDate = dateRange[0].format('YYYY-MM-DD');
      // Force the end date to end of day in local time
      const endDate = dateRange[1].format('YYYY-MM-DD');
      
      params.startDate = startDate;
      params.endDate = endDate;
      
    }
    
    setSearchParams(params);
    fetchComments(1, pagination.pageSize, params);
  };

  const handleResetSearch = () => {
    searchForm.resetFields();
    setSearchParams({});
    fetchComments(1, pagination.pageSize);
  };

  const handleDeleteComment = async (commentId) => {
    try {
     
      
      const response = await CommentService.adminDeleteComment(commentId, user.access_token);
      
      if (response.status === 'OK') {
        message.success(response.message || 'Xóa bình luận thành công');
        // Refresh danh sách bình luận
        fetchComments(pagination.current, pagination.pageSize, searchParams);
      } else {
        message.error(response.message || 'Không thể xóa bình luận');
      }
    } catch (error) {
     
      // Nếu gặp lỗi 404, vẫn làm mới danh sách để hiển thị đúng trạng thái
      if (error.response?.status === 404) {
        message.success('Bình luận đã được xóa');
        fetchComments(pagination.current, pagination.pageSize, searchParams);
      } else {
        message.error(error.response?.data?.message || 'Không thể xóa bình luận');
      }
    }
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const roundedRating = Math.round(rating);
    
    for (let i = 0; i < 5; i++) {
      stars.push(
        <StarFilled 
          key={i} 
          style={{ 
            color: i < roundedRating ? '#fadb14' : '#e8e8e8',
            marginRight: 2
          }} 
        />
      );
    }
    
    return (
      <span>
        {stars} {rating}/5
      </span>
    );
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: '_id',
      key: '_id',
      width: 80,
    },
    {
      title: 'Người dùng',
      key: 'user',
      render: (record) => (
        <div>
          <div>{record.userName}</div>
          <div style={{ fontSize: '12px', color: '#888' }}>{record.userEmail}</div>
        </div>
      ),
      width: 150,
    },
    {
      title: 'Sản phẩm',
      dataIndex: 'productName',
      key: 'productName',
      width: 150,
    },
    {
      title: 'Nội dung',
      dataIndex: 'content',
      key: 'content',
      width: 300,
      render: (text) => <div style={{ whiteSpace: 'pre-wrap' }}>{text}</div>,
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating) => renderRatingStars(rating),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date) => moment(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space size="small">
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa bình luận này?"
            onConfirm={() => handleDeleteComment(record._id)}
            okText="Có"
            cancelText="Không"
          >
            <Button 
              icon={<DeleteOutlined />} 
              danger 
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3}>Quản lý bình luận</Title>
      
      <Card style={{ marginBottom: 20 }}>
        <Form
          form={searchForm}
          layout="vertical"
          onFinish={handleSearch}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="keyword"
                label="Từ khóa"
              >
                <Input 
                  placeholder="Tìm theo nội dung, tên sản phẩm, tên người dùng"
                  prefix={<SearchOutlined />}
                />
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="productId"
                label="Sản phẩm"
              >
                <Select
                  placeholder="Chọn sản phẩm"
                  allowClear
                >
                  {Array.isArray(products) && products.length > 0 ? products.map((product) => (
                    <Option key={product.id || product._id} value={product.id || product._id}>
                      {product.name}
                    </Option>
                  )) : <Option value="" disabled>Không có sản phẩm</Option>}
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={8}>
              <Form.Item
                name="dateRange"
                label="Khoảng thời gian"
              >
                <RangePicker 
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                  allowClear
                  placeholder={['Từ ngày', 'Đến ngày']}
                  ranges={{
                    'Hôm nay': [moment().startOf('day'), moment().endOf('day')],
                    'Tuần này': [moment().startOf('week'), moment().endOf('week')],
                    'Tháng này': [moment().startOf('month'), moment().endOf('month')],
                    '3 tháng gần đây': [moment().subtract(3, 'months'), moment()]
                  }}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row>
            <Col span={24} style={{ textAlign: 'right' }}>
              <Space>
                <Button 
                  icon={<ReloadOutlined />} 
                  onClick={handleResetSearch}
                >
                  Đặt lại
                </Button>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<SearchOutlined />}
                >
                  Tìm kiếm
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>
      
      <Table
        loading={loading}
        columns={columns}
        dataSource={comments}
        rowKey="_id"
        pagination={pagination}
        onChange={handleTableChange}
        scroll={{ x: 1100 }}
      />
    </div>
  );
};

export default AdminCommentPage; 