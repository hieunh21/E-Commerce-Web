import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Badge, Tag, message, Typography, Drawer, Descriptions, Steps, Select, Tooltip, Input, DatePicker, Row, Col, Card, Statistic, notification } from 'antd';
import { EyeOutlined, CheckOutlined, StopOutlined, CarOutlined, ExclamationCircleOutlined, SearchOutlined, ReloadOutlined, FileExcelOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import * as OrderService from '../../services/OrderService';
import moment from 'moment';
import 'moment/locale/vi';
import { CSVLink } from 'react-csv';

moment.locale('vi');

const { Title, Text } = Typography;
const { Step } = Steps;
const { Option } = Select;
const { confirm } = Modal;
const { RangePicker } = DatePicker;

const AdminOrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    shipping: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const user = useSelector((state) => state.user);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Lấy danh sách đơn hàng
  useEffect(() => {
    fetchOrders();
  }, [pagination.current, pagination.pageSize]);

  // Lọc đơn hàng mỗi khi searchText, dateRange, hoặc statusFilter thay đổi
  useEffect(() => {
    if (!orders.length) return;

    const applyFilters = () => {
      let result = [...orders];

      // Lọc theo text search
      if (searchText) {
        const lowerCaseSearchText = searchText.toLowerCase();
        result = result.filter(order => 
          (order.id && order.id.toString().includes(lowerCaseSearchText)) ||
          (order.shippingAddress?.fullName && order.shippingAddress.fullName.toLowerCase().includes(lowerCaseSearchText)) ||
          (order.shippingAddress?.phone && order.shippingAddress.phone.includes(lowerCaseSearchText))
        );
      }

      // Lọc theo khoảng thời gian
      if (dateRange && dateRange[0] && dateRange[1]) {
        const startDate = dateRange[0].startOf('day');
        const endDate = dateRange[1].endOf('day');
        
        result = result.filter(order => {
          if (!order.createdAt && !order.created_at) {
            return false;
          }
          
          const orderDate = moment(order.createdAt || order.created_at);
          if (!orderDate.isValid()) {
            return false;
          }
          
          const isInRange = orderDate.isBetween(startDate, endDate, null, '[]');
          return isInRange;
        });
      }

      // Lọc theo trạng thái
      if (statusFilter) {
        result = result.filter(order => order.status === statusFilter);
      }

      setFilteredOrders(result);
      
      // Cập nhật pagination để hiển thị đúng số trang dựa trên kết quả lọc
      const totalPages = Math.ceil(result.length / pagination.pageSize);
      const currentPage = pagination.current > totalPages ? 1 : pagination.current;
      
      setPagination(prev => ({
        ...prev,
        current: currentPage,
        total: result.length,
        pageSize: prev.pageSize
      }));

      
      // Cập nhật thống kê từ dữ liệu đã lọc
      updateStatistics(result);
    };

    applyFilters();
  }, [orders, searchText, dateRange, statusFilter]);

  // Cập nhật thống kê
  const updateStatistics = (ordersData) => {
    // Đảm bảo tổng doanh thu luôn là số
    let calculatedRevenue = 0;
    try {
      // Lọc các đơn hàng đã hoàn thành và đã thanh toán
      const completedPaidOrders = ordersData.filter(order => 
        order.status === 'completed' && 
        (order.isPaid === true || order.is_paid === true || order.isPaid === 1 || order.is_paid === 1)
      );
      
      // Tính tổng doanh thu từ các đơn hàng đã hoàn thành và đã thanh toán
      calculatedRevenue = completedPaidOrders.reduce((sum, order) => {
        // Thử lấy giá trị đơn hàng từ các thuộc tính khác nhau
        let orderPrice = 0;
        
        if (order.totalPrice && !isNaN(parseFloat(order.totalPrice))) {
          orderPrice = parseFloat(order.totalPrice);
        } else if (order.total_price && !isNaN(parseFloat(order.total_price))) {
          orderPrice = parseFloat(order.total_price);
        } else {
          orderPrice = calculateOrderTotal(order);
        }
        
        return sum + orderPrice;
      }, 0);

      // Nếu doanh thu vẫn không phải là số, gán giá trị mặc định 0
      if (isNaN(calculatedRevenue)) {
        calculatedRevenue = 0;
      }
    } catch (error) {
      calculatedRevenue = 0;
    }

    const stats = {
      total: ordersData.length,
      pending: ordersData.filter(o => o.status === 'pending').length,
      processing: ordersData.filter(o => o.status === 'processing').length,
      shipping: ordersData.filter(o => o.status === 'shipping').length,
      completed: ordersData.filter(o => o.status === 'completed').length,
      cancelled: ordersData.filter(o => o.status === 'cancelled').length,
      revenue: calculatedRevenue
    };
    
    setStatistics(stats);
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await OrderService.getAllOrders(0, user?.access_token);
      
      if (response.status === 'OK') {
        // Đảm bảo dữ liệu đúng định dạng
        const processedOrders = Array.isArray(response.data) ? response.data : response.data?.data || [];
        
        // Debug thông tin
        if (processedOrders.length > 0) {
          // Thử parse nếu là string
          if (processedOrders[0].shipping_address && typeof processedOrders[0].shipping_address === 'string') {
            try {
              const parsedAddress = JSON.parse(processedOrders[0].shipping_address);
            } catch (e) {
              // Error parsing shipping_address
            }
          }
        }
        
        // Đảm bảo mỗi đơn hàng đều có trạng thái hợp lệ
        const validatedOrders = processedOrders.map(order => {
          let status = order.status;
          
          // Xác định trạng thái nếu status không có giá trị hoặc không hợp lệ
          if (!status || status === 'undefined') {
            if (order.isCancelled) {
              status = 'cancelled';
            } else if (order.isDelivered) {
              status = 'completed';
            } else if (order.isPaid && !order.isDelivered) {
              status = 'shipping';
            } else {
              status = 'pending';
            }
          }
          
          // Xử lý thông tin địa chỉ giao hàng từ chuỗi JSON
          let shippingAddressObject = {};
          
          try {
            // Nếu shipping_address là chuỗi JSON, parse nó
            if (order.shipping_address && typeof order.shipping_address === 'string') {
              shippingAddressObject = JSON.parse(order.shipping_address);
            } 
            // Nếu đã là object, sử dụng trực tiếp
            else if (order.shipping_address && typeof order.shipping_address === 'object') {
              shippingAddressObject = order.shipping_address;
            }
            // Nếu shippingAddress đã là object, sử dụng nó
            else if (order.shippingAddress && typeof order.shippingAddress === 'object') {
              shippingAddressObject = order.shippingAddress;
            }
          } catch (error) {
            // Error parsing shipping_address
          }
          
          return {
            ...order,
            status: status,
            shippingAddress: shippingAddressObject
          };
        });
        
        setOrders(validatedOrders);
        setFilteredOrders(validatedOrders);
        updateStatistics(validatedOrders);
        
        // Cập nhật tổng số đơn hàng cho phân trang
        setPagination(prev => ({
          ...prev,
          total: validatedOrders.length
        }));
      } else {
        message.error(response.message || 'Không thể tải danh sách đơn hàng');
      }
    } catch (error) {
      message.error("Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  // Xem chi tiết đơn hàng
  const handleViewOrderDetails = (record) => {
    // Đặt dữ liệu đơn hàng ban đầu
    setSelectedOrder(record);
    setIsDrawerVisible(true);
    
    // Bắt đầu loading sản phẩm
    setLoadingProducts(true);
    
    // Lấy thông tin sản phẩm của đơn hàng
    const fetchOrderProducts = async () => {
      const orderId = record._id || record.id;
      try {
        const response = await OrderService.getOrderProducts(orderId, user.access_token);
        
        if (response.status === 'OK' || response.status === 'SUCCESS') {
          // Cập nhật dữ liệu đơn hàng với thông tin sản phẩm
          setSelectedOrder(prev => ({
            ...prev,
            orderItems: response.data || []
          }));
        } else {
          message.error('Không thể lấy thông tin sản phẩm: ' + response.message);
        }
      } catch (error) {
        message.error('Lỗi khi lấy thông tin sản phẩm đơn hàng');
      } finally {
        // Kết thúc loading
        setLoadingProducts(false);
      }
    };
    
    fetchOrderProducts();
  };

  // Cập nhật trạng thái đơn hàng
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    confirm({
      title: `Bạn có chắc chắn muốn cập nhật trạng thái đơn hàng?`,
      icon: <ExclamationCircleOutlined />,
      content: `Trạng thái mới: ${getStatusLabel(newStatus)}`,
      okText: 'Đồng ý',
      cancelText: 'Hủy',
      async onOk() {
        try {
          // Tìm đơn hàng cần cập nhật trong danh sách
          const orderToUpdate = orders.find(order => (order.id || order._id) === orderId);
          if (!orderToUpdate) {
            message.error('Không tìm thấy đơn hàng');
            return;
          }
          
          // Lưu trạng thái cũ để có thể khôi phục nếu cập nhật thất bại
          const oldStatus = orderToUpdate.status || '';
          
          // Tạo thông báo tiến trình
          const key = `update-${orderId}`;
          message.loading({ content: `Đang cập nhật trạng thái đơn hàng #${orderId}...`, key });
          
          // Cập nhật UI ngay lập tức để tạo trải nghiệm người dùng tốt hơn
          const updatedOrders = orders.map(order => {
            if ((order.id || order._id) === orderId) {
              return {
                ...order,
                status: newStatus,
                // Cập nhật các trạng thái khác nếu cần
                isPaid: newStatus === 'completed' ? true : order.isPaid,
                isDelivered: newStatus === 'completed' ? true : order.isDelivered
              };
            }
            return order;
          });
          
          setOrders(updatedOrders);
          setFilteredOrders(
            filteredOrders.map(order => {
              if ((order.id || order._id) === orderId) {
                return {
                  ...order,
                  status: newStatus,
                  isPaid: newStatus === 'completed' ? true : order.isPaid,
                  isDelivered: newStatus === 'completed' ? true : order.isDelivered
                };
              }
              return order;
            })
          );
          
          // Cập nhật đơn hàng hiện đang xem chi tiết (nếu có)
          if (selectedOrder && (selectedOrder.id === orderId || selectedOrder._id === orderId)) {
            setSelectedOrder({
              ...selectedOrder,
              status: newStatus,
              isPaid: newStatus === 'completed' ? true : selectedOrder.isPaid,
              isDelivered: newStatus === 'completed' ? true : selectedOrder.isDelivered
            });
          }
          
          // Cập nhật thống kê
          updateStatistics(updatedOrders);
          
          // Gọi API để cập nhật trạng thái trong database
          const response = await OrderService.updateOrderStatus(
            orderId,
            newStatus,
            user.access_token
          );
          
          if (response.status === 'OK') {
            message.success({ content: `Cập nhật trạng thái đơn hàng thành công`, key, duration: 2 });
            
            // Hiển thị thông báo chi tiết
            notification.success({
              message: 'Cập nhật trạng thái thành công',
              description: `Đơn hàng #${orderId} đã được cập nhật từ "${getStatusLabel(oldStatus)}" sang "${getStatusLabel(newStatus)}"`,
              placement: 'topRight'
            });
            
            // Cập nhật lại danh sách đơn hàng từ server sau khi cập nhật thành công
            // fetchOrders();
          } else {
            // Nếu cập nhật thất bại, khôi phục lại UI
            message.error({ content: response.message || 'Cập nhật trạng thái thất bại', key, duration: 2 });
            
            // Hiển thị thông báo chi tiết lỗi
            notification.error({
              message: 'Cập nhật trạng thái thất bại',
              description: response.message || 'Không thể cập nhật trạng thái đơn hàng trong cơ sở dữ liệu',
              placement: 'topRight'
            });
            
            // Khôi phục UI về trạng thái cũ
            const restoredOrders = orders.map(order => {
              if ((order.id || order._id) === orderId) {
                return {
                  ...order,
                  status: oldStatus,
                  isPaid: orderToUpdate.isPaid,
                  isDelivered: orderToUpdate.isDelivered
                };
              }
              return order;
            });
            
            setOrders(restoredOrders);
            setFilteredOrders(
              filteredOrders.map(order => {
                if ((order.id || order._id) === orderId) {
                  return {
                    ...order,
                    status: oldStatus,
                    isPaid: orderToUpdate.isPaid,
                    isDelivered: orderToUpdate.isDelivered
                  };
                }
                return order;
              })
            );
            
            // Khôi phục đơn hàng hiện đang xem chi tiết
            if (selectedOrder && (selectedOrder.id === orderId || selectedOrder._id === orderId)) {
              setSelectedOrder({
                ...selectedOrder,
                status: oldStatus,
                isPaid: orderToUpdate.isPaid,
                isDelivered: orderToUpdate.isDelivered
              });
            }
            
            // Cập nhật lại thống kê
            updateStatistics(restoredOrders);
          }
        } catch (error) {
          message.error(`Cập nhật trạng thái đơn hàng thất bại: ${error.message}`);
          
          // Hiển thị thông báo chi tiết lỗi
          notification.error({
            message: 'Lỗi khi cập nhật trạng thái',
            description: error.message || 'Đã xảy ra lỗi không xác định khi cập nhật trạng thái đơn hàng',
            placement: 'topRight'
          });
        }
      }
    });
  };

  // Reset tất cả các bộ lọc
  const handleResetFilters = () => {
    setSearchText('');
    setDateRange(null);
    setStatusFilter(null);
    setFilteredOrders(orders);
  };

  // Xử lý tìm kiếm
  const handleSearch = (value) => {
    setSearchText(value);
  };

  // Xử lý lọc theo ngày
  const handleDateRangeChange = (dates) => {
    // Lưu giá trị khoảng ngày vào state
    setDateRange(dates);
    
    // Nếu người dùng xóa khoảng ngày (nhấn nút xóa trên date picker)
    if (!dates) {
      // Áp dụng lọc lại mà không có lọc theo ngày
      let result = [...orders];
      
      // Vẫn giữ lọc theo text search nếu có
      if (searchText) {
        const lowerCaseSearchText = searchText.toLowerCase();
        result = result.filter(order => 
          (order.id && order.id.toString().includes(lowerCaseSearchText)) ||
          (order.shippingAddress?.fullName && order.shippingAddress.fullName.toLowerCase().includes(lowerCaseSearchText)) ||
          (order.shippingAddress?.phone && order.shippingAddress.phone.includes(lowerCaseSearchText))
        );
      }
      
      // Vẫn giữ lọc theo trạng thái nếu có
      if (statusFilter) {
        result = result.filter(order => order.status === statusFilter);
      }
      
      setFilteredOrders(result);
      updateStatistics(result);
    }
  };

  // Xử lý lọc theo trạng thái
  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
  };

  // Xử lý thay đổi phân trang
  const handleTableChange = (pagination) => {
    setPagination({
      ...pagination
    });
  };

  // Chuẩn bị dữ liệu xuất CSV
  const prepareCSVData = () => {
    return filteredOrders.map(order => ({
      'Mã đơn hàng': order._id,
      'Khách hàng': order.shippingAddress?.fullName || '',
      'Số điện thoại': order.shippingAddress?.phone || '',
      'Email': order.userEmail || '',
      'Địa chỉ': order.shippingAddress?.address || '',
      'Tổng tiền': order.totalPrice || 0,
      'Trạng thái': getStatusLabel(order.status),
      'Ngày đặt': moment(order.createdAt).format('DD/MM/YYYY HH:mm'),
      'Phương thức thanh toán': order.paymentMethod === 'later_money' || order.paymentMethod === 'cod' || order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản'
    }));
  };

  // Lấy nhãn hiển thị cho từng trạng thái
  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'Chờ xác nhận';
      case 'processing':
        return 'Đang xử lý';
      case 'shipping':
        return 'Đang giao hàng';
      case 'completed':
        return 'Hoàn thành';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return 'Không xác định';
    }
  };

  // Lấy màu cho trạng thái
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'orange';
      case 'processing':
        return 'blue';
      case 'shipping':
        return 'purple';
      case 'completed':
        return 'green';
      case 'cancelled':
        return 'red';
      default:
        return 'default';
    }
  };

  // Lấy số bước hiện tại dựa trên trạng thái
  const getCurrentStep = (status) => {
    switch (status) {
      case 'pending':
        return 0;
      case 'processing':
        return 1;
      case 'shipping':
        return 2;
      case 'completed':
        return 3;
      case 'cancelled':
        return 4; // Trường hợp đặc biệt, xử lý riêng trong render
      default:
        return 0;
    }
  };

  // Lấy danh sách trạng thái tiếp theo hợp lệ
  const getNextStatuses = (currentStatus, order) => {
    // Kiểm tra xem đơn hàng đã thanh toán chưa
    // COD chỉ được coi là đã thanh toán khi completed
    const paymentMethod = order?.paymentMethod || order?.payment_method || '';
    const isPaid = order?.isPaid || order?.is_paid || 
                   (paymentMethod === 'banking') ||
                   (paymentMethod === 'cod' && currentStatus === 'completed') ||
                   (paymentMethod === 'later_money' && currentStatus === 'completed');
    
    switch (currentStatus) {
      case 'pending':
        return [
          { value: 'processing', label: 'Đang xử lý' },
          { value: 'cancelled', label: 'Hủy đơn hàng' }
        ];
      case 'processing':
        // Nếu đã thanh toán, không cho phép hủy
        const processingActions = [{ value: 'shipping', label: 'Đang giao hàng' }];
        if (!isPaid) {
          processingActions.push({ value: 'cancelled', label: 'Hủy đơn hàng' });
        }
        return processingActions;
      case 'shipping':
        // Đang giao hàng thì không cho phép hủy
        return [
          { value: 'completed', label: 'Hoàn thành' }
        ];
      case 'completed':
        return [];
      case 'cancelled':
        return [];
      default:
        return [];
    }
  };

  // Hiển thị hành động phù hợp dựa trên trạng thái đơn hàng
  const renderOrderActions = (record) => {
    // Lấy id đơn hàng
    const orderId = record.id || record._id;
    
    // Nếu trạng thái không xác định, hiển thị các hành động mặc định
    if (!record.status || record.status === 'undefined' || record.status === 'Không xác định') {
      return (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button 
              icon={<EyeOutlined />} 
              onClick={() => handleViewOrderDetails(record)}
              type="primary"
              ghost
              size="small"
            />
          </Tooltip>
          <Tooltip title="Xác nhận đơn hàng">
            <Button
              icon={<CheckOutlined />}
              onClick={() => handleUpdateOrderStatus(orderId, 'pending')}
              type="default"
              size="small"
            />
          </Tooltip>
          <Tooltip title="Đang xử lý">
            <Button
              icon={<CheckOutlined />}
              onClick={() => handleUpdateOrderStatus(orderId, 'processing')}
              type="default"
              size="small"
            />
          </Tooltip>
          <Tooltip title="Hủy đơn hàng">
            <Button
              icon={<StopOutlined />}
              onClick={() => handleUpdateOrderStatus(orderId, 'cancelled')}
              type="danger"
              size="small"
            />
          </Tooltip>
        </Space>
      );
    }
    
    // Mã cho các trạng thái đã xác định
    const nextStatuses = getNextStatuses(record.status, record);
    
    return (
      <Space size="small">
        <Tooltip title="Xem chi tiết">
          <Button 
            icon={<EyeOutlined />} 
            onClick={() => handleViewOrderDetails(record)}
            type="primary"
            ghost
            size="small"
          />
        </Tooltip>
        
        {nextStatuses.map(status => (
          <Tooltip key={status.value} title={status.label}>
            <Button
              icon={status.value === 'cancelled' ? <StopOutlined /> : 
                   status.value === 'shipping' ? <CarOutlined /> : <CheckOutlined />}
              onClick={() => handleUpdateOrderStatus(orderId, status.value)}
              type={status.value === 'cancelled' ? 'danger' : status.value === 'completed' ? 'success' : 'default'}
              size="small"
            />
          </Tooltip>
        ))}
      </Space>
    );
  };

  // Tính tổng giá trị đơn hàng
  const calculateOrderTotal = (order) => {
    if (!order || !order.orderItems) return 0;
    return order.orderItems.reduce((total, item) => {
      return total + (item.price * item.amount);
    }, 0);
  };
  
  // Format tiền tệ
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
  };

  // Cấu hình cột cho bảng
  const columns = [
    {
      title: 'Mã đơn hàng',
      key: 'id',
      render: (_, record) => record.id || record._id,
      width: 80,
    },
    {
      title: 'Khách hàng',
      key: 'customerName',
      render: (_, record) => record.shippingAddress?.fullName || record.customer_name || 'Không có thông tin',
      width: 150,
    },
    {
      title: 'Số điện thoại',
      key: 'phone',
      render: (_, record) => record.shippingAddress?.phone || record.phone || 'Không có thông tin',
      width: 120,
    },
    {
      title: 'Địa chỉ',
      key: 'address',
      ellipsis: true,
      render: (_, record) => record.shippingAddress?.address || record.address || 'Không có thông tin',
      width: 180,
    },
    {
      title: 'Tổng tiền',
      key: 'totalPrice',
      render: (_, record) => formatCurrency(record.totalPrice || record.total_price || calculateOrderTotal(record) || 0),
      sorter: (a, b) => {
        const priceA = parseFloat(a.totalPrice || a.total_price || calculateOrderTotal(a) || 0);
        const priceB = parseFloat(b.totalPrice || b.total_price || calculateOrderTotal(b) || 0);
        return priceA - priceB;
      },
      width: 140,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_, record) => (
        <Tag color={getStatusColor(record.status)}>
          {getStatusLabel(record.status)}
        </Tag>
      ),
      width: 140,
    },
    {
      title: 'Ngày đặt',
      key: 'createdAt',
      render: (_, record) => moment(record.createdAt || record.created_at).format('DD/MM/YYYY HH:mm'),
      sorter: (a, b) => {
        const dateA = moment(a.createdAt || a.created_at).valueOf();
        const dateB = moment(b.createdAt || b.created_at).valueOf();
        return dateA - dateB;
      },
      width: 150,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 120,
      render: (_, record) => renderOrderActions(record),
      fixed: 'right',
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Quản lý đơn hàng</Title>
        
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Tổng đơn hàng" 
                value={statistics.total} 
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Chờ xác nhận" 
                value={statistics.pending}
                valueStyle={{ color: 'orange' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Đang xử lý" 
                value={statistics.processing}
                valueStyle={{ color: 'blue' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Đang giao" 
                value={statistics.shipping}
                valueStyle={{ color: 'purple' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Hoàn thành" 
                value={statistics.completed}
                valueStyle={{ color: 'green' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Card>
              <Statistic 
                title="Doanh thu" 
                value={statistics.revenue || 0}
                valueStyle={{ color: '#cf1322' }}
                suffix="VNĐ"
                precision={0}
                formatter={(value) => {
                  // Đảm bảo giá trị là số trước khi định dạng
                  const numberValue = parseFloat(value) || 0;
                  return isNaN(numberValue) ? '0' : new Intl.NumberFormat('vi-VN').format(numberValue);
                }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      <div style={{ marginBottom: 16, background: '#f5f5f5', padding: 16, borderRadius: 8 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={6}>
            <Input.Search
              placeholder="Tìm theo mã, tên, SĐT"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} md={6}>
            <RangePicker 
              style={{ width: '100%' }} 
              value={dateRange} 
              onChange={handleDateRangeChange}
              placeholder={['Từ ngày', 'Đến ngày']}
              format="DD/MM/YYYY"
              allowClear={true}
              showToday={true}
              ranges={{
                'Hôm nay': [moment().startOf('day'), moment().endOf('day')],
                'Tuần này': [moment().startOf('week'), moment().endOf('week')],
                'Tháng này': [moment().startOf('month'), moment().endOf('month')],
                '3 tháng gần đây': [moment().subtract(3, 'month').startOf('day'), moment().endOf('day')],
              }}
              popupStyle={{ zIndex: 1050 }}
              getPopupContainer={trigger => trigger.parentNode}
            />
          </Col>
          <Col xs={24} md={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="Trạng thái"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              allowClear
            >
              <Option value="pending">Chờ xác nhận</Option>
              <Option value="processing">Đang xử lý</Option>
              <Option value="shipping">Đang giao hàng</Option>
              <Option value="completed">Hoàn thành</Option>
              <Option value="cancelled">Đã hủy</Option>
            </Select>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right' }}>
            <Space>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={handleResetFilters}
              >
                Đặt lại
              </Button>
              {/* <Button 
                icon={<ReloadOutlined />} 
                type="primary" 
                onClick={fetchOrders}
              >
                Làm mới
              </Button> */}
              {filteredOrders.length > 0 && (
                <CSVLink 
                  data={prepareCSVData()} 
                  filename={`don-hang-${moment().format('YYYY-MM-DD')}.csv`}
                >
                  {/* <Button icon={<FileExcelOutlined />} type="primary" ghost>
                    Xuất Excel
                  </Button> */}
                </CSVLink>
              )}
            </Space>
          </Col>
        </Row>
      </div>

      <Table
        columns={columns}
        dataSource={filteredOrders}
        rowKey={record => record.id || record._id}
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        scroll={{ x: 1000 }}
        size="middle"
      />

      <Drawer
        title={`Chi tiết đơn hàng #${selectedOrder ? (selectedOrder.id || selectedOrder._id) : ''}`}
        placement="right"
        closable={true}
        onClose={() => setIsDrawerVisible(false)}
        visible={isDrawerVisible}
        width={700}
        extra={
          selectedOrder && (
            <Select
              placeholder="Cập nhật trạng thái"
              style={{ width: 200 }}
              onChange={(value) => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, value)}
            >
              {selectedOrder.status && selectedOrder.status !== 'undefined' 
                ? getNextStatuses(selectedOrder.status, selectedOrder).map(status => (
                  <Option key={status.value} value={status.value}>{status.label}</Option>
                ))
                : [
                  <Option key="pending" value="pending">Chờ xác nhận</Option>,
                  <Option key="processing" value="processing">Đang xử lý</Option>,
                  <Option key="shipping" value="shipping">Đang giao hàng</Option>,
                  <Option key="completed" value="completed">Hoàn thành</Option>,
                  <Option key="cancelled" value="cancelled">Hủy đơn hàng</Option>
                ]
              }
            </Select>
          )
        }
      >
        {selectedOrder && (
          <>
            <Steps
              current={selectedOrder.status ? getCurrentStep(selectedOrder.status) : 0}
              status={selectedOrder.status === 'cancelled' ? 'error' : 'process'}
              style={{ marginBottom: 24 }}
            >
              <Step title="Đặt hàng" description="Chờ xác nhận" />
              <Step title="Xử lý" description="Đang chuẩn bị" />
              <Step title="Vận chuyển" description="Đang giao hàng" />
              <Step title="Hoàn thành" description="Đã giao hàng" />
            </Steps>

            <Descriptions title="Thông tin đơn hàng" bordered column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}>
              <Descriptions.Item label="Mã đơn hàng">{selectedOrder.id || selectedOrder._id}</Descriptions.Item>
              <Descriptions.Item label="Ngày đặt">{moment(selectedOrder.createdAt || selectedOrder.created_at).format('DD/MM/YYYY HH:mm')}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={getStatusColor(selectedOrder.status)}>
                  {getStatusLabel(selectedOrder.status)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức thanh toán">
                {selectedOrder.paymentMethod === 'later_money' || selectedOrder.paymentMethod === 'cod' || selectedOrder.payment_method === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản'}
              </Descriptions.Item>
              <Descriptions.Item label="Đã thanh toán">
                <Tag color={(() => {
                  const paymentMethod = selectedOrder.paymentMethod || selectedOrder.payment_method || '';
                  const isPaid = selectedOrder.isPaid || selectedOrder.is_paid || 
                                (paymentMethod === 'banking') ||
                                (paymentMethod === 'cod' && selectedOrder.status === 'completed') ||
                                (paymentMethod === 'later_money' && selectedOrder.status === 'completed');
                  return isPaid ? 'green' : 'volcano';
                })()}>
                  {(() => {
                    const paymentMethod = selectedOrder.paymentMethod || selectedOrder.payment_method || '';
                    const isPaid = selectedOrder.isPaid || selectedOrder.is_paid || 
                                  (paymentMethod === 'banking') ||
                                  (paymentMethod === 'cod' && selectedOrder.status === 'completed') ||
                                  (paymentMethod === 'later_money' && selectedOrder.status === 'completed');
                    return isPaid ? 'Đã thanh toán' : 'Chưa thanh toán';
                  })()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tổng tiền">
                <Text strong>{formatCurrency(selectedOrder.totalPrice || selectedOrder.total_price || calculateOrderTotal(selectedOrder) || 0)}</Text>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16, marginBottom: 16 }}>
              <Title level={5}>Cập nhật trạng thái:</Title>
              <Space>
                {selectedOrder.status && selectedOrder.status !== 'undefined'
                  ? getNextStatuses(selectedOrder.status, selectedOrder).map(status => (
                    <Button
                      key={status.value}
                      type={status.value === 'cancelled' ? 'danger' : status.value === 'completed' ? 'primary' : 'default'}
                      icon={status.value === 'cancelled' ? <StopOutlined /> : 
                          status.value === 'shipping' ? <CarOutlined /> : <CheckOutlined />}
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, status.value)}
                    >
                      {status.label}
                    </Button>
                  ))
                  : (
                    <>
                      <Button
                        type="default"
                        icon={<CheckOutlined />}
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, 'pending')}
                      >
                        Chờ xác nhận
                      </Button>
                      <Button
                        type="default"
                        icon={<CheckOutlined />}
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, 'processing')}
                      >
                        Đang xử lý
                      </Button>
                      <Button
                        type="default"
                        icon={<CarOutlined />}
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, 'shipping')}
                      >
                        Đang giao hàng
                      </Button>
                      <Button
                        type="primary"
                        icon={<CheckOutlined />}
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, 'completed')}
                      >
                        Hoàn thành
                      </Button>
                      <Button
                        type="danger"
                        icon={<StopOutlined />}
                        onClick={() => handleUpdateOrderStatus(selectedOrder.id || selectedOrder._id, 'cancelled')}
                      >
                        Hủy đơn hàng
                      </Button>
                    </>
                  )
                }
              </Space>
            </div>

            <Descriptions title="Thông tin người nhận" bordered style={{ marginTop: 24 }} column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}>
              <Descriptions.Item label="Họ tên">{selectedOrder.shippingAddress?.fullName || selectedOrder.customer_name || 'Không có thông tin'}</Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{selectedOrder.shippingAddress?.phone || selectedOrder.phone || 'Không có thông tin'}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ" span={2}>
                {selectedOrder.shippingAddress?.address || selectedOrder.address || 'Không có thông tin'}
              </Descriptions.Item>
            </Descriptions>

            <Title level={4} style={{ margin: '24px 0 16px' }}>Sản phẩm đặt mua</Title>
            <Table
              loading={loadingProducts}
              dataSource={selectedOrder.orderItems || []}
              rowKey={record => record._id || record.product || record.product_id || Math.random().toString()}
              pagination={false}
              locale={{
                emptyText: 'Không có dữ liệu sản phẩm đơn hàng'
              }}
              columns={[
                {
                  title: 'Sản phẩm',
                  dataIndex: 'name',
                  key: 'name',
                  render: (name, record) => (
                    <Space>
                      {record.image && (
                        <img 
                          src={record.image} 
                          alt={name || 'Sản phẩm'} 
                          style={{ width: 50, height: 50, objectFit: 'cover' }} 
                        />
                      )}
                      <span>{name || record.product_name || 'Sản phẩm'}</span>
                    </Space>
                  ),
                },
                {
                  title: 'Giá',
                  dataIndex: 'price',
                  key: 'price',
                  render: price => formatCurrency(price || 0),
                },
                {
                  title: 'Số lượng',
                  dataIndex: 'amount',
                  key: 'amount',
                  render: (amount, record) => amount || record.quantity || 1,
                },
                {
                  title: 'Thành tiền',
                  key: 'total',
                  render: (_, record) => formatCurrency((record.price || 0) * (record.amount || record.quantity || 1)),
                },
              ]}
            />
          </>
        )}
      </Drawer>
    </div>
  );
};

export default AdminOrderPage; 