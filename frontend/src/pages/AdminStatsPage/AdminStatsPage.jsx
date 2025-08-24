import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Statistic, Table, Image, Tag, Spin, Alert, Empty, Tooltip, message, Button, DatePicker, Space } from 'antd';
import { ShoppingOutlined, DollarOutlined, UserOutlined, PieChartOutlined, ReloadOutlined, RiseOutlined, FileExcelOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import * as ProductService from '../../services/ProductService';
import * as OrderService from '../../services/OrderService';
import * as UserService from '../../services/UserService';
import { formatImageUrl } from '../../utils';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import moment from 'moment';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const AdminStatsPage = () => {
  const [topSellingProducts, setTopSellingProducts] = useState([]);
  const [loadingTopProducts, setLoadingTopProducts] = useState(false);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0
  });
  const [loading, setLoading] = useState(false);
  const [dailySalesStats, setDailySalesStats] = useState([]);
  const [loadingDailyStats, setLoadingDailyStats] = useState(false);
  const [dailyStatsMessage, setDailyStatsMessage] = useState('');
  const [dateRange, setDateRange] = useState([
    moment().subtract(7, 'days'), // 7 ngày trước đến hôm nay
    moment()
  ]);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminPermission = () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          message.error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn');
          navigate('/sign-in');
          return false;
        }
        
        const decoded = jwtDecode(token);
        const isTokenValid = decoded.exp * 1000 > Date.now();
        const isAdmin = decoded.isAdmin === true || decoded.isAdmin === 1 || decoded.isAdmin === '1';
        
        if (!isTokenValid) {
          message.error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
          navigate('/sign-in');
          return false;
        }
        
        if (!isAdmin) {
          message.error('Bạn không có quyền truy cập trang này');
          navigate('/');
          return false;
        }
        
        return true;
      } catch (error) {
        message.error('Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại');
        navigate('/sign-in');
        return false;
      }
    };

    const hasPermission = checkAdminPermission();
    if (hasPermission) {
      fetchData();
    }
  }, [navigate]);

  // useEffect riêng để gọi lại API khi dateRange thay đổi
  useEffect(() => {
    if (dateRange && dateRange.length === 2) {
      fetchDailySalesStats();
    }
  }, [dateRange]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      await Promise.all([
        fetchTopSellingProducts(),
        fetchGeneralStats(),
        fetchDailySalesStats()
      ]);
    } catch (error) {
      // Error fetching dashboard data
    } finally {
      setLoading(false);
    }
  };

  // Fetch top selling products
  const fetchTopSellingProducts = async () => {
    try {
      setLoadingTopProducts(true);
      const response = await ProductService.getTopSellingProducts(5);
      if (response && response.status === 'OK') {
        setTopSellingProducts(response.data || []);
      }
    } catch (error) {
      message.error('Không thể lấy danh sách sản phẩm bán chạy: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoadingTopProducts(false);
    }
  };

  // Fetch general statistics
  const fetchGeneralStats = async () => {
    try {
      // Lấy dữ liệu từ các API
      const [revenueResponse, ordersResponse, usersResponse, productsResponse] = await Promise.all([
        OrderService.getTotalRevenue(),
        OrderService.getTotalOrders(),
        UserService.getTotalUsers(),
        ProductService.getTotalProducts()
      ]);
      
      setStats({
        totalRevenue: revenueResponse.data || 0,
        totalOrders: ordersResponse.data || 0,
        totalUsers: usersResponse.data || 0,
        totalProducts: productsResponse.data || 0
      });
    } catch (error) {
      message.error('Không thể lấy thống kê tổng quan: ' + (error.response?.data?.message || error.message));
    }
  };

  // Fetch daily sales statistics
  const fetchDailySalesStats = async () => {
    try {
      setLoadingDailyStats(true);
      const startDate = dateRange[0]?.format('YYYY-MM-DD');
      const endDate = dateRange[1]?.format('YYYY-MM-DD');

      const response = await OrderService.getDailySalesStats(startDate, endDate);

      if (response && response.status === 'OK') {
        // Chuyển đổi định dạng ngày để hiển thị
        const formattedData = response.data.map(item => ({
          ...item,
          date: item.date || 'N/A'
        }));
        setDailySalesStats(formattedData);
        setDailyStatsMessage(response.message || '');
        
        if (formattedData.length === 0) {
          message.info(response.message || 'Không có dữ liệu trong khoảng thời gian đã chọn');
        }
      } else {
        message.error(response.message || 'Không thể lấy dữ liệu thống kê theo ngày');
        setDailySalesStats([]);
        setDailyStatsMessage('');
      }
    } catch (error) {
      message.error('Đã xảy ra lỗi khi lấy dữ liệu thống kê: ' + (error.response?.data?.message || error.message));
      setDailySalesStats([]);
      setDailyStatsMessage('');
    } finally {
      setLoadingDailyStats(false);
    }
  };

  // Hàm xử lý khi thay đổi khoảng thời gian
  const handleDateRangeChange = (dates) => {
    setDateRange(dates);
  };

  // Hàm xuất Excel
  const exportToExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Thống kê doanh thu');

      // Thêm tiêu đề với định dạng
      worksheet.mergeCells('A1:D1');
      const titleCell = worksheet.getCell('A1');
      titleCell.value = 'BÁO CÁO THỐNG KÊ DOANH THU';
      titleCell.font = {
        name: 'Arial',
        size: 16,
        bold: true,
      };
      titleCell.alignment = { horizontal: 'center' };

      // Thêm khoảng thời gian
      worksheet.mergeCells('A2:D2');
      const dateRangeCell = worksheet.getCell('A2');
      dateRangeCell.value = `Từ ngày ${dateRange[0]?.format('DD/MM/YYYY')} đến ngày ${dateRange[1]?.format('DD/MM/YYYY')}`;
      dateRangeCell.font = {
        name: 'Arial',
        size: 12,
      };
      dateRangeCell.alignment = { horizontal: 'center' };

      // Thêm tiêu đề cột
      worksheet.addRow(['Ngày', 'Số đơn hàng', 'Sản phẩm đã bán', 'Doanh thu']);
      
      // Định dạng tiêu đề cột
      const headerRow = worksheet.getRow(3);
      headerRow.eachCell((cell) => {
        cell.font = {
          bold: true,
          name: 'Arial',
          size: 12,
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFD3D3D3' },
        };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
        cell.alignment = { horizontal: 'center' };
      });

      // Thêm dữ liệu
      dailySalesStats.forEach((item) => {
        worksheet.addRow([
          moment(item.date).format('DD/MM/YYYY'), 
          item.order_count, 
          item.product_count, 
          `${new Intl.NumberFormat('vi-VN').format(item.revenue)} đ`
        ]);
      });

      // Định dạng các cột dữ liệu
      worksheet.eachRow((row, rowIndex) => {
        if (rowIndex >= 4) { // Bỏ qua hàng tiêu đề và tiêu đề cột
          row.eachCell((cell, colIndex) => {
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' },
            };
            
            // Căn giữa số lượng, căn phải doanh thu
            if (colIndex === 2 || colIndex === 3) {
              cell.alignment = { horizontal: 'center' };
            } else if (colIndex === 4) {
              cell.alignment = { horizontal: 'right' };
            }
          });
        }
      });

      // Điều chỉnh độ rộng cột
      worksheet.getColumn(1).width = 15;
      worksheet.getColumn(2).width = 15;
      worksheet.getColumn(3).width = 20;
      worksheet.getColumn(4).width = 20;

      // Xuất file
      const buffer = await workbook.xlsx.writeBuffer();
      const fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const fileName = `thong_ke_doanh_thu_${moment().format('DD-MM-YYYY')}.xlsx`;
      const blob = new Blob([buffer], { type: fileType });
      saveAs(blob, fileName);

      message.success('Xuất báo cáo thống kê thành công!');
    } catch (error) {
      message.error('Đã xảy ra lỗi khi xuất báo cáo');
    }
  };

  // Cấu hình cột cho bảng sản phẩm bán chạy
  const topProductsColumns = [
    {
      title: 'Hình ảnh',
      dataIndex: 'image',
      key: 'image',
      width: 80,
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
      width: 150,
      render: price => `${new Intl.NumberFormat('vi-VN').format(price)} VNĐ`,
    },
    {
      title: 'Đã bán',
      dataIndex: 'total_sold',
      key: 'total_sold',
      width: 120,
      render: total_sold => (
        <Tag color="green" icon={<RiseOutlined />}>
          {total_sold} sản phẩm
        </Tag>
      ),
      sorter: (a, b) => a.total_sold - b.total_sold,
      defaultSortOrder: 'descend',
    },
  ];

  // Cấu hình cột cho bảng thống kê theo ngày
  const dailyStatsColumns = [
    {
      title: 'Ngày',
      dataIndex: 'date',
      key: 'date',
      render: (date) => {
        if (!date) return 'N/A';
        // Chuyển đổi từ YYYY-MM-DD sang DD/MM/YYYY
        const formattedDate = moment(date).format('DD/MM/YYYY');
        return formattedDate;
      }
    },
    {
      title: 'Số đơn hàng',
      dataIndex: 'order_count',
      key: 'order_count',
      align: 'center',
    },
    {
      title: 'Sản phẩm đã bán',
      dataIndex: 'product_count',
      key: 'product_count',
      align: 'center',
    },
    {
      title: 'Doanh thu',
      dataIndex: 'revenue',
      key: 'revenue',
      align: 'right',
      render: revenue => `${new Intl.NumberFormat('vi-VN').format(revenue)} đ`,
    },
  ];

  return (
    <div className="admin-stats-page" style={{ padding: '20px' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={2}>Thống kê cửa hàng</Title>
        <Button 
          type="primary" 
          icon={<ReloadOutlined />} 
          onClick={fetchData}
          loading={loading}
        >
          Làm mới dữ liệu
        </Button>
      </div>

      {/* Thống kê tổng quan */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Tổng doanh thu"
              value={stats.totalRevenue}
              precision={0}
              formatter={(value) => `${new Intl.NumberFormat('vi-VN').format(value)} VNĐ`}
              valueStyle={{ color: '#3f8600' }}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Tổng đơn hàng"
              value={stats.totalOrders}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ShoppingOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Tổng người dùng"
              value={stats.totalUsers}
              valueStyle={{ color: '#722ed1' }}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Tổng sản phẩm"
              value={stats.totalProducts}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<PieChartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Sản phẩm bán chạy */}
      <Card 
        title={<Title level={4}>Top 5 Sản Phẩm Bán Chạy Nhất</Title>}
        style={{ marginBottom: 24 }}
        loading={loadingTopProducts}
      >
        {topSellingProducts.length > 0 ? (
          <Table 
            columns={topProductsColumns}
            dataSource={topSellingProducts.map(p => ({ ...p, key: p.product_id }))}
            pagination={false}
            rowKey="product_id"
          />
        ) : (
          <Empty description="Không có dữ liệu bán hàng" />
        )}
      </Card>

      {/* Thống kê doanh thu theo ngày */}
      <Card 
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title level={4}>Thống Kê Doanh Thu Theo Ngày</Title>
            <Space>
              <RangePicker 
                value={dateRange}
                onChange={handleDateRangeChange}
                format="DD/MM/YYYY"
              />
              <Button 
                type="primary" 
                icon={<FileExcelOutlined />} 
                onClick={exportToExcel}
                disabled={dailySalesStats.length === 0}
              >
                Xuất Excel
              </Button>
            </Space>
          </div>
        }
        style={{ marginBottom: 24 }}
        loading={loadingDailyStats}
      >
        {dailySalesStats.length > 0 ? (
          <Table 
            columns={dailyStatsColumns}
            dataSource={dailySalesStats.map((item, index) => ({ ...item, key: index }))}
            pagination={false}
            rowKey="key"
          />
        ) : (
          <Empty description={dailyStatsMessage || "Không có dữ liệu thống kê theo ngày"} />
        )}
      </Card>
    </div>
  );
};

export default AdminStatsPage; 