import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, Upload, message, Popconfirm, Typography, Tooltip, Image, Card, Alert, Divider, Tag, Empty } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined, ExclamationCircleOutlined, BugOutlined, LogoutOutlined, CheckCircleOutlined, KeyOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import * as ProductService from '../../services/ProductService';
import * as CategoryService from '../../services/CategoryService';
import * as UserService from '../../services/UserService';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import API_ENDPOINTS from '../../config/api';
import { formatImageUrl } from '../../utils';

const { Option } = Select;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { confirm } = Modal;

const AdminProductPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [filters, setFilters] = useState({
    category_id: undefined,
    priceRange: [0, 0],
    stockRange: [0, 0],
  });
  const user = useSelector((state) => state.user);
  const [debugInfo, setDebugInfo] = useState(null);
  const [debugVisible, setDebugVisible] = useState(true);
  const navigate = useNavigate();
  
  // Refs cho các input giá và tồn kho
  const minPriceRef = React.useRef(null);
  const maxPriceRef = React.useRef(null);
  const minStockRef = React.useRef(null);
  const maxStockRef = React.useRef(null);
  const categorySelectRef = React.useRef(null);
  const searchInputRef = React.useRef(null);

  // Hàm để fetch sản phẩm với các bộ lọc
  const fetchProductsWithFilters = async (filterParams) => {
    try {
      setLoading(true);
      
      // Đảm bảo filterParams luôn có page và limit
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
        ...filterParams
      };
      
      let response;
      
      // CASE 1: Chỉ lọc theo danh mục (không có bộ lọc khác)
      if (params.category_id !== undefined && params.category_id !== null &&
          !params.search && 
          (!params.priceRange || params.priceRange[0] <= 0 && params.priceRange[1] <= 0) &&
          (!params.stockRange || params.stockRange[0] <= 0 && params.stockRange[1] <= 0)) {
        
        // Chuyển đổi category_id thành số
        const categoryId = Number(params.category_id);
        
        // Sử dụng API riêng cho lọc theo danh mục
        response = await ProductService.getProductsByCategory(
          !isNaN(categoryId) ? categoryId : params.category_id, 
          params.limit, 
          params.page
        );
      }
      // CASE 2: Tìm kiếm theo từ khóa
      else if (params.search) {
        response = await ProductService.searchProducts(params.search, params.limit, params.page);
      }
      // CASE 3: Lọc kết hợp nhiều điều kiện
      else if (params.category_id !== undefined || 
              (params.priceRange && (params.priceRange[0] > 0 || params.priceRange[1] > 0)) || 
              (params.stockRange && (params.stockRange[0] > 0 || params.stockRange[1] > 0))) {
        
        // Tạo bản sao sạch của params
        const filtersCopy = { ...params };
        
        // Chuyển đổi category_id nếu cần
        if (filtersCopy.category_id !== undefined && filtersCopy.category_id !== null) {
          const numCategoryId = Number(filtersCopy.category_id);
          if (!isNaN(numCategoryId)) {
            filtersCopy.category_id = numCategoryId;
          }
        }
        
        response = await ProductService.filterProducts(filtersCopy, params.limit, params.page);
      }
      // CASE 4: Mặc định lấy tất cả sản phẩm
      else {
        response = await ProductService.getAllProducts(params.limit, params.page);
      }
      
      if (response && response.status === 'OK') {
        const productsData = response.data?.data || [];
        
        setProducts(productsData);
        setPagination(prev => ({
          ...prev,
          current: params.page,
          total: response.data.total || 0
        }));
      } else {
        message.error("Dữ liệu không hợp lệ từ server!");
      }
    } catch (error) {
      message.error("Không thể lấy danh sách sản phẩm: " + (error.message || "Lỗi không xác định"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Kiểm tra token
        const token = localStorage.getItem('access_token');
        if (!token) {
          message.error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn');
          navigate('/sign-in');
          return;
        }
        
        // Kiểm tra token hợp lệ
        try {
          const decoded = jwtDecode(token);
          const isTokenValid = decoded.exp * 1000 > Date.now();
          const isAdmin = decoded.isAdmin === true || 
                         decoded.isAdmin === 1 || 
                         decoded.isAdmin === '1';
                         
          if (!isTokenValid) {
            message.error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
            navigate('/sign-in');
            return;
          }
          
          if (!isAdmin) {
            message.error('Bạn không có quyền truy cập trang này');
            navigate('/');
            return;
          }
        } catch (error) {
          message.error('Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại');
          navigate('/sign-in');
          return;
        }
        
        // Lấy danh sách danh mục - sử dụng getAllCategories
        const categoryResponse = await CategoryService.getAllCategories();
        setCategories(categoryResponse.data);
        
        // Lấy danh sách sản phẩm với bộ lọc ban đầu
        const initialFilters = {
          page: pagination.current,
          limit: pagination.pageSize,
          category_id: filters.category_id
        };
        
        await fetchProductsWithFilters(initialFilters);
      } catch (error) {
        message.error("Không thể lấy dữ liệu!");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Xử lý tạo sản phẩm mới
  const handleAddProduct = () => {
    setIsEditing(false);
    setCurrentProduct(null);
    setImageUrl('');
    form.resetFields();
    setIsModalVisible(true);
  };

  // Xử lý chỉnh sửa sản phẩm
  const handleEditProduct = (record) => {
    setIsEditing(true);
    setCurrentProduct(record);
    setImageUrl(record.image);
    form.setFieldsValue({
      name: record.name,
      price: record.price,
      description: record.description,
      category_id: record.category_id,
      countInStock: record.count_in_stock,
      rating: record.rating,
      discount: record.discount,
      image: record.image,
    });
    setIsModalVisible(true);
  };

  // Xử lý xóa sản phẩm
  const handleDeleteProduct = (id) => {
    confirm({
      title: 'Bạn có chắc chắn muốn xóa sản phẩm này?',
      icon: <ExclamationCircleOutlined />,
      content: 'Hành động này không thể hoàn tác',
      okText: 'Đồng ý',
      okType: 'danger',
      cancelText: 'Hủy',
      async onOk() {
        try {
          // Lấy token chính xác từ localStorage
          const token = localStorage.getItem('access_token');
          if (!token) {
            throw new Error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn');
          }
          
          const response = await ProductService.deleteProduct(id, token);
          if (response.status === 'OK') {
            message.success("Xóa sản phẩm thành công");
            fetchProductsWithFilters(filters);
          }
        } catch (error) {
          message.error("Xóa sản phẩm thất bại: " + error.message);
        }
      }
    });
  };

  // Xử lý lưu sản phẩm
  const handleSaveProduct = async () => {
    try {
      const values = await form.validateFields();
      const productData = {
        ...values,
        category_id: values.category_id,
        image: imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'
      };
      
      // Lấy token chính xác từ localStorage
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn');
      }

      if (isEditing) {
        // Cập nhật sản phẩm
        const response = await ProductService.updateProduct(
          currentProduct.id,
          productData,
          token // Sử dụng token từ localStorage
        );
        if (response.status === 'OK') {
          message.success("Cập nhật sản phẩm thành công");
        }
      } else {
        // Tạo sản phẩm mới
        const response = await ProductService.createProduct(
          productData,
          token // Sử dụng token từ localStorage
        );
        if (response.status === 'OK') {
          message.success("Thêm sản phẩm thành công");
        }
      }
      
      setIsModalVisible(false);
      fetchProductsWithFilters(filters);
    } catch (error) {
      message.error(error.message || "Lưu sản phẩm thất bại");
    }
  };

  // Thêm hàm mới này sau handleSaveProduct
  // Xử lý upload ảnh theo giao diện customRequest của Ant Design
  const handleCustomRequest = async ({ file, onSuccess, onError, onProgress }) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      // Lấy token từ localStorage
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn');
      }
      
      // Upload ảnh lên server
      const response = await axios.post(API_ENDPOINTS.IMAGES.UPLOAD, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress({ percent });
        }
      });
      
      if (response.data.status === 'OK') {
        // Lấy URL từ response
        const imageUrl = response.data.data.url;
        
        // Cập nhật UI
        setImageUrl(imageUrl);
        form.setFieldsValue({ image: imageUrl });
        
        // Thông báo thành công
        message.success('Tải ảnh lên thành công');
        
        // Gọi callback thành công
        onSuccess(response.data, file);
      } else {
        const errorMsg = response.data.message || 'Tải ảnh lên thất bại';
        message.error(errorMsg);
        onError(new Error(errorMsg));
      }
    } catch (error) {
      message.error('Tải ảnh lên thất bại: ' + (error.message || 'Lỗi không xác định'));
      onError(error);
    }
  };

  // Hàm chuyển đổi file thành Base64 (không sử dụng nữa, giữ lại cho tương thích)
  const getBase64 = (img, callback) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => callback(reader.result));
    reader.readAsDataURL(img);
  };

  // Kiểm tra trước khi tải ảnh lên
  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('Bạn chỉ có thể tải lên file JPG/PNG!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Kích thước ảnh phải nhỏ hơn 2MB!');
    }
    return isJpgOrPng && isLt2M;
  };

  // Đặt URL ảnh trực tiếp
  const handleImageUrlChange = (e) => {
    const url = e.target.value;
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      setImageUrl(url);
      // Không chuyển đổi URL thành base64
      form.setFieldsValue({ image: url });
    } else if (!url) {
      setImageUrl(null);
    }
  };

  // Xử lý khi thay đổi trang
  const handlePageChange = (pagination, tableFilters, sorter, extra) => {
    // Table của Ant Design truyền các tham số khác nhau khi onChange
    // pagination: { current, pageSize, total }
    
    // Cập nhật state pagination
    setPagination({
      ...pagination,
      current: pagination.current,
      pageSize: pagination.pageSize
    });
    
    // Cập nhật bộ lọc với trang mới
    const newFilters = {
      ...filters, // Giữ các bộ lọc hiện tại
      page: pagination.current
    };
    
    setFilters(newFilters);
    
    // Gọi API với bộ lọc mới
    fetchProductsWithFilters(newFilters);
  };

  // Xử lý tìm kiếm
  const handleSearch = (value) => {
    const searchValue = value.trim();
    
    // Cập nhật state searchText
    setSearchText(searchValue);
    
    // Cập nhật form value để đồng bộ
    filterForm.setFieldsValue({ search: searchValue });
    
    // Cập nhật bộ lọc với từ khóa tìm kiếm và reset về trang 1
    const newFilters = {
      ...filters,
      search: searchValue || undefined,
      page: 1 // Reset về trang đầu tiên khi tìm kiếm
    };
    
    // Reset về trang 1
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
    
    // Cập nhật state filters và gọi API
    setFilters(newFilters);
    fetchProductsWithFilters(newFilters);
  };

  // Kiểm tra token
  const checkToken = () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setDebugInfo({
          status: 'error',
          message: 'Không tìm thấy token trong localStorage',
          token: null
        });
        return;
      }

      const decoded = jwtDecode(token);
      const isTokenValid = decoded.exp * 1000 > Date.now();
      
      // Kiểm tra quyền admin với các dạng dữ liệu khác nhau
      const isAdmin = decoded.isAdmin === true || 
                     decoded.isAdmin === 1 || 
                     decoded.isAdmin === '1';

      setDebugInfo({
        status: isTokenValid ? 'success' : 'error',
        message: isTokenValid 
          ? `Token còn hạn sử dụng (hết hạn: ${new Date(decoded.exp * 1000).toLocaleString()})`
          : 'Token đã hết hạn',
        decoded: decoded,
        isAdmin: isAdmin,
        token: token.substring(0, 20) + '...'
      });
    } catch (error) {
      setDebugInfo({
        status: 'error',
        message: `Lỗi khi kiểm tra token: ${error.message}`,
        token: null
      });
    }
  };

  // Xử lý đăng xuất
  const handleLogout = () => {
    try {
      // Xóa tất cả token và thông tin người dùng trong localStorage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('persist:user');
      
      // Hiển thị thông báo thành công
      message.success('Đã đăng xuất thành công');
      
      // Chuyển hướng về trang đăng nhập
      navigate('/sign-in');
    } catch (error) {
      message.error('Đăng xuất thất bại: ' + error.message);
    }
  };

  // Xử lý thay đổi danh mục
  const handleCategorySelectChange = (value) => {
    // Xử lý trường hợp hủy chọn danh mục (clear)
    if (value === undefined || value === null || value === '') {
      // Cập nhật form
      filterForm.setFieldsValue({ category_id: undefined });
      
      // Reset về trạng thái không lọc theo danh mục
      const newFilters = {
        ...filters,
        category_id: undefined,
        page: 1
      };
      
      setFilters(newFilters);
      setPagination(prev => ({ ...prev, current: 1 }));
      
      fetchProductsWithFilters(newFilters);
      return;
    }
    
    // Chuyển đổi value thành số nếu có giá trị
    const categoryId = Number(value);
    
    // Cập nhật form
    filterForm.setFieldsValue({ category_id: !isNaN(categoryId) ? categoryId : value });
    
    // Tìm danh mục trong danh sách
    const selectedCategory = categories.find(c => {
      const catId = Number(c.id);
      const match = !isNaN(catId) && catId === categoryId;
      return match;
    });
    
    // Tạo bộ lọc mới
    const newFilters = {
      ...filters,
      // Sử dụng id gốc nếu không thể chuyển đổi thành số
      category_id: !isNaN(categoryId) ? categoryId : value,
      page: 1  // Reset về trang đầu tiên khi thay đổi bộ lọc
    };
    
    // Cập nhật state pagination
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
    
    // Cập nhật state filters
    setFilters(newFilters);
    
    // Gọi API với bộ lọc mới
    fetchProductsWithFilters(newFilters);
  };

  // Xử lý khi thay đổi danh mục
  const handleCategoryChange = (categoryId) => {
    const newFilters = {
      ...filters,
      category_id: categoryId === "all" ? undefined : categoryId,
      page: 1 // Reset về trang đầu tiên khi thay đổi bộ lọc
    };
    
    setFilters(newFilters);
    setPagination({
      ...pagination,
      current: 1
    });
    
    fetchProductsWithFilters(newFilters);
  };

  // Xử lý thay đổi giá thấp nhất
  const handleMinPriceChange = (value) => {
    // Cập nhật form
    filterForm.setFieldsValue({ minPrice: value });
    
    // Cập nhật filters
    setFilters(prev => ({ 
      ...prev, 
      priceRange: [value || 0, prev.priceRange[1]] 
    }));
  };
  
  // Xử lý thay đổi giá cao nhất
  const handleMaxPriceChange = (value) => {
    // Cập nhật form
    filterForm.setFieldsValue({ maxPrice: value });
    
    // Cập nhật filters
    setFilters(prev => ({ 
      ...prev, 
      priceRange: [prev.priceRange[0], value || 0] 
    }));
  };
  
  // Xử lý thay đổi tồn kho thấp nhất
  const handleMinStockChange = (value) => {
    // Cập nhật form
    filterForm.setFieldsValue({ minStock: value });
    
    // Cập nhật filters
    setFilters(prev => ({ 
      ...prev, 
      stockRange: [value || 0, prev.stockRange[1]] 
    }));
  };
  
  // Xử lý thay đổi tồn kho cao nhất
  const handleMaxStockChange = (value) => {
    // Cập nhật form
    filterForm.setFieldsValue({ maxStock: value });
    
    // Cập nhật filters
    setFilters(prev => ({ 
      ...prev, 
      stockRange: [prev.stockRange[0], value || 0] 
    }));
  };

  // Xử lý áp dụng filter sau khi người dùng đã nhập xong
  const applyFilters = () => {
    fetchProductsWithFilters(filters);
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
      title: 'Hình ảnh',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: image => (
        <Image 
          src={formatImageUrl(image)} 
          alt="product" 
          style={{ width: 50, height: 50, objectFit: 'cover' }} 
          preview={{ src: formatImageUrl(image) }}
        />
      ),
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      key: 'name',
      ellipsis: {
        showTitle: false,
      },
      render: (name) => (
        <Tooltip placement="topLeft" title={name}>
          {name}
        </Tooltip>
      ),
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      render: price => `${new Intl.NumberFormat('vi-VN').format(price)} VNĐ`,
      sorter: (a, b) => a.price - b.price,
      width: 150,
    },
    {
      title: 'Danh mục',
      dataIndex: 'category_id',
      key: 'category_id',
      width: 150,
      render: category_id => {
        // Đảm bảo so sánh số với số
        const numCategoryId = Number(category_id);
        const category = categories.find(c => Number(c.id) === numCategoryId);
        
        return category ? category.name : 'Không có';
      }
    },
    {
      title: 'Số lượng',
      dataIndex: 'count_in_stock',
      key: 'count_in_stock',
      width: 100,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="middle">
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditProduct(record)}
            type="primary"
            ghost
          />
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDeleteProduct(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
          >
            <Button 
              icon={<DeleteOutlined />} 
              danger
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-product-page">
      {/* Debug Panel */}
      {/* {debugVisible && (
        <Card 
          title={
            <Space>
              <BugOutlined style={{ color: '#1890ff' }} />
              <span>Debug Panel</span>
            </Space>
          }
          extra={
            <Button size="small" onClick={() => setDebugVisible(false)}>
              Ẩn
            </Button>
          }
          style={{ marginBottom: 16 }}
        >
          <div style={{ marginBottom: 16 }}>
            <Space wrap>
              <Button 
                type="primary" 
                icon={<KeyOutlined />} 
                onClick={checkToken}
              >
                Kiểm tra Token
              </Button>
              <Button 
                danger 
                icon={<LogoutOutlined />} 
                onClick={handleLogout}
              >
                Đăng xuất
              </Button>
            </Space>
          </div>
          
          <Divider orientation="left">Thông tin người dùng</Divider>
          
          <p><strong>User ID:</strong> {user?.id || 'N/A'}</p>
          <p>
            <strong>IsAdmin:</strong> {' '}
            {user?.isAdmin ? (
              <Tag color="green"><CheckCircleOutlined /> Có</Tag>
            ) : (
              <Tag color="red">Không</Tag>
            )}
            <small> (kiểu dữ liệu: {typeof user?.isAdmin})</small>
          </p>
          <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
          
          {debugInfo && (
            <>
              <Divider orientation="left">Thông tin Token</Divider>
              <Alert
                message={debugInfo.status === 'success' ? 'Token hợp lệ' : 'Token không hợp lệ'}
                description={
                  <>
                    <p>{debugInfo.message}</p>
                    {debugInfo.decoded && (
                      <>
                        <p><strong>User ID:</strong> {debugInfo.decoded.id}</p>
                        <p><strong>Email:</strong> {debugInfo.decoded.email}</p>
                        <p>
                          <strong>IsAdmin:</strong> {' '}
                          {debugInfo.isAdmin ? (
                            <Tag color="green"><CheckCircleOutlined /> Có</Tag>
                          ) : (
                            <Tag color="red">Không</Tag>
                          )}
                          <small> (giá trị gốc: {String(debugInfo.decoded.isAdmin)}, kiểu: {typeof debugInfo.decoded.isAdmin})</small>
                        </p>
                      </>
                    )}
                  </>
                }
                type={debugInfo.status}
                showIcon
              />
            </>
          )}
        </Card>
      )} */}
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={2}>Quản lý sản phẩm</Title>
        <Space>
          {!debugVisible && (
            <Button 
              icon={<BugOutlined />} 
              onClick={() => setDebugVisible(true)}
            >
              Debug
            </Button>
          )}
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddProduct}
          >
            Thêm sản phẩm
          </Button>
        </Space>
      </div>

      <div className="search-filter-section" style={{ marginBottom: 16 }}>
        <Form form={filterForm} layout="inline" style={{ width: '100%' }}>
          <Form.Item name="search">
            <Input.Search
              placeholder="Tìm kiếm sản phẩm..."
              onSearch={handleSearch}
              style={{ width: 300, marginRight: 16 }}
              allowClear
              ref={searchInputRef}
            />
          </Form.Item>
          
          <div className="filters" style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap', width: '100%' }}>
            <Form.Item name="category_id" label="Danh mục">
              <Select
                placeholder="Lọc theo danh mục"
                style={{ width: 200 }}
                allowClear
                onChange={handleCategorySelectChange}
                optionFilterProp="children"
                ref={categorySelectRef}
              >
                {categories.map(category => (
                  <Option key={category.id} value={Number(category.id)}>{category.name}</Option>
                ))}
              </Select>
            </Form.Item>
            
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: 8 }}>Giá từ:</span>
              <Form.Item name="minPrice" noStyle>
                <InputNumber
                  min={0}
                  step={100000}
                  style={{ width: 150 }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  onChange={handleMinPriceChange}
                  onBlur={applyFilters}
                  ref={minPriceRef}
                />
              </Form.Item>
              <span style={{ margin: '0 8px' }}>đến</span>
              <Form.Item name="maxPrice" noStyle>
                <InputNumber
                  min={0}
                  step={100000}
                  style={{ width: 150 }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  onChange={handleMaxPriceChange}
                  onBlur={applyFilters}
                  ref={maxPriceRef}
                />
              </Form.Item>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: 8 }}>Tồn kho từ:</span>
              <Form.Item name="minStock" noStyle>
                <InputNumber
                  min={0}
                  style={{ width: 100 }}
                  onChange={handleMinStockChange}
                  onBlur={applyFilters}
                  ref={minStockRef}
                />
              </Form.Item>
              <span style={{ margin: '0 8px' }}>đến</span>
              <Form.Item name="maxStock" noStyle>
                <InputNumber
                  min={0}
                  style={{ width: 100 }}
                  onChange={handleMaxStockChange}
                  onBlur={applyFilters}
                  ref={maxStockRef}
                />
              </Form.Item>
            </div>
            
            <Button 
              type="primary" 
              onClick={() => {
                // 1. Reset form
                filterForm.resetFields();
                
                // 2. Reset state
                const resetFilters = {
                  category_id: undefined,
                  priceRange: [0, 0],
                  stockRange: [0, 0],
                  search: undefined
                };
                
                setFilters(resetFilters);
                setSearchText('');
                
                // 3. Reset pagination
                setPagination(prev => ({
                  ...prev,
                  current: 1
                }));
                
                // 4. Gọi API để lấy tất cả sản phẩm
                fetchProductsWithFilters({});
              }}
            >
              Xóa bộ lọc
            </Button>
          </div>
        </Form>
      </div>
      
      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        pagination={pagination}
        loading={loading}
        onChange={handlePageChange}
        scroll={{ x: 1000 }}
      />

      <Modal
        title={isEditing ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        visible={isModalVisible}
        onOk={handleSaveProduct}
        onCancel={() => setIsModalVisible(false)}
        width={700}
        okText={isEditing ? "Cập nhật" : "Thêm mới"}
        cancelText="Hủy"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            rating: 0,
            discount: 0,
            countInStock: 0
          }}
        >
          <Form.Item
            name="name"
            label="Tên sản phẩm"
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
          >
            <Input placeholder="Nhập tên sản phẩm" />
          </Form.Item>

          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: 'Vui lòng nhập giá sản phẩm!' }]}
          >
            <InputNumber
              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/\$\s?|(,*)/g, '')}
              style={{ width: '100%' }}
              placeholder="Nhập giá sản phẩm"
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="Mô tả"
          >
            <TextArea rows={4} placeholder="Nhập mô tả sản phẩm" />
          </Form.Item>

          <Form.Item
            name="category_id"
            label="Danh mục sản phẩm"
            rules={[{ required: true, message: 'Vui lòng chọn danh mục sản phẩm!' }]}
          >
            <Select placeholder="Chọn danh mục sản phẩm">
              {categories.map(category => (
                <Option key={category.id} value={category.id}>{category.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="countInStock"
            label="Số lượng trong kho"
            rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="Nhập số lượng" />
          </Form.Item>

          <Form.Item
            name="discount"
            label="Giảm giá (%)"
          >
            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="Giảm giá (%)" />
          </Form.Item>

          <Form.Item
            name="rating"
            label="Đánh giá"
          >
            <InputNumber 
              min={0} 
              max={5} 
              step={0.1} 
              style={{ width: '100%' }} 
              placeholder="Đánh giá sẽ được tính tự động từ bình luận của khách hàng" 
              disabled 
              defaultValue={0}
            />
            <span style={{ color: '#888', fontSize: '12px' }}>Đánh giá sẽ được tự động tính từ bình luận của khách hàng</span>
          </Form.Item>

          <Form.Item
            name="image"
            label="URL hình ảnh"
          >
            <Input placeholder="Nhập URL hình ảnh" onChange={handleImageUrlChange} />
          </Form.Item>

          <Form.Item label="Tải ảnh lên">
            <Upload
              name="image"
              listType="picture-card"
              className="avatar-uploader"
              showUploadList={false}
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
            >
              {imageUrl ? (
                <img src={formatImageUrl(imageUrl)} alt="avatar" style={{ width: '100%' }} />
              ) : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminProductPage; 