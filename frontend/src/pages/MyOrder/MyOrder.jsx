import React, { useEffect, useState } from 'react';
import Loading from '../../components/LoadingComponent/Loading';
import { useSelector } from 'react-redux';
import { WrapperItemOrder, WrapperListOrder, WrapperHeaderItem, WrapperFooterItem, WrapperContainer, WrapperStatus } from './style';
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent';
import { useLocation, useNavigate } from 'react-router-dom';
import * as OrderService from '../../services/OrderService';
import { message, Empty, Modal, Button, Pagination } from 'antd';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import { ExclamationCircleFilled } from '@ant-design/icons';

const { confirm } = Modal;

const MyOrder = () => {
  const location = useLocation();
  const { state } = location;
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [pageSize] = useState(10); // Số đơn hàng mỗi trang
  const user = useSelector((state) => state.user);

  // Fetch orders when component mounts or page changes
  useEffect(() => {
    if (!user?.access_token) {
      message.warning("Vui lòng đăng nhập để xem đơn hàng");
      navigate('/sign-in');
      return;
    }
    
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await OrderService.getOrdersByUser(user.access_token, currentPage, pageSize);
        
        if (res?.status === "OK") {
          if (res.data?.data) {
            setOrders(res.data.data);
            setTotalOrders(res.data.total || 0);
          } else {
            setOrders(res.data || []);
            setTotalOrders(0);
          }
        } else {
          message.error(res?.message || "Không thể tải đơn hàng");
        }
      } catch (error) {
        message.error("Đã xảy ra lỗi khi tải đơn hàng");
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrders();
  }, [user, navigate, currentPage, pageSize]);

  // Format giá tiền
  const formatPrice = (price) => {
    if (!price && price !== 0) return '0 VNĐ';
    const formatter = new Intl.NumberFormat('vi-VN');
    return `${formatter.format(price)} VNĐ`;
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleDetailsOrder = (id) => {
    navigate(`/details-order/${id}`, {
      state: {
        token: user?.access_token,
      },
    });
  };

  const showCancelConfirm = (orderId, orderCode) => {
    confirm({
      title: 'Xác nhận hủy đơn hàng',
      icon: <ExclamationCircleFilled style={{ color: '#ff4d4f' }} />,
      content: `Bạn có chắc chắn muốn hủy đơn hàng #${orderCode} không? Hành động này không thể hoàn tác.`,
      okText: 'Hủy đơn hàng',
      okType: 'danger',
      cancelText: 'Giữ lại',
      onOk() {
        handleCancelOrder(orderId);
      },
    });
  };

  const handleCancelOrder = async (orderId) => {
    try {
      setCancellingOrder(orderId);
      setLoading(true);
      const res = await OrderService.cancelOrder(orderId, user.access_token);
      if (res?.status === "OK") {
        message.success("Hủy đơn hàng thành công");
        // Refresh current page to get updated data
        const refreshRes = await OrderService.getOrdersByUser(user.access_token, currentPage, pageSize);
        if (refreshRes?.status === "OK") {
          if (refreshRes.data?.data) {
            setOrders(refreshRes.data.data);
            setTotalOrders(refreshRes.data.total || 0);
          } else {
            setOrders(refreshRes.data || []);
            setTotalOrders(0);
          }
        }
      } else {
        message.error(res?.message || "Không thể hủy đơn hàng");
      }
    } catch (error) {
      message.error("Đã xảy ra lỗi khi hủy đơn hàng");
    } finally {
      setLoading(false);
      setCancellingOrder(null);
    }
  };

  const renderProduct = (data) => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return <div style={{ padding: '10px', textAlign: 'center' }}>Không có sản phẩm nào</div>;
    }
    
    return data.map((item) => {
      return (
        <WrapperHeaderItem key={item?._id || item?.product}>
          <img
            src={item?.image}
            style={{
              width: '70px',
              height: '70px',
              objectFit: 'cover',
              border: '1px solid rgb(238, 238, 238)',
              padding: '2px',
            }}
            alt={item?.name}
          />
          <div
            style={{
              width: 260,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginLeft: '10px',
            }}
          >
            {item?.name}
          </div>
          <span style={{ fontSize: '13px', color: '#242424', marginLeft: '10px' }}>x{item?.amount || 1}</span>
          <span style={{ fontSize: '13px', color: '#242424', marginLeft: 'auto' }}>{formatPrice(item?.price)}</span>
        </WrapperHeaderItem>
      );
    });
  };

  const getOrderStatus = (order) => {
    // Ưu tiên sử dụng status từ database nếu có
    if (order.status) {
      switch (order.status) {
        case 'cancelled':
          return "Đã hủy";
        case 'completed':
          return "Đã giao hàng";
        case 'shipping':
          return "Đang giao hàng";
        case 'processing':
          return "Đang xử lý";
        case 'pending':
          return "Chờ xác nhận";
        default:
          break;
      }
    }
    
    // Fallback logic cho các đơn hàng cũ không có status
    if (order.isCancelled) return "Đã hủy";
    if (order.isDelivered) return "Đã giao hàng";
    if (order.isPaid && !order.isDelivered) return "Đang giao hàng";
    return "Đang xử lý";
  };

  return (
    <>
      <HeaderComponent />
      <Loading isLoading={loading}>
        <WrapperContainer>
          <div style={{ height: '100%', width: '1270px', margin: '0 auto', padding: '20px 0' }}>
            <h2>Đơn hàng của tôi</h2>
            {Array.isArray(orders) && orders.length > 0 ? (
              <>
                <WrapperListOrder>
                  {orders.map((order) => {
                    // Logic hủy đơn hàng: COD chỉ được coi là đã thanh toán khi completed
                    const paymentMethod = order.paymentMethod || '';
                    const isPaidOrder = order.isPaid || 
                                       (paymentMethod === 'banking') ||
                                       (paymentMethod === 'cod' && order.status === 'completed') ||
                                       (paymentMethod === 'later_money' && order.status === 'completed');
                    const canCancel = !order.isDelivered && !isPaidOrder && !order.isCancelled;
                    const orderId = order?._id?.toString() || '';
                    const shortId = orderId.length > 6 ? orderId.substring(orderId.length - 6) : orderId;
                    const isCurrentlyCancelling = cancellingOrder === order._id;
                    
                    return (
                      <WrapperItemOrder key={order?._id || Math.random()}>
                        <WrapperStatus>
                          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
                            Đơn hàng #{shortId || 'N/A'}
                          </span>
                          <div style={{ marginTop: '10px' }}>
                            <span style={{ color: 'black' }}>Trạng thái: </span>
                            <span style={{ 
                              color: order.isCancelled ? 'gray' : order.isDelivered ? 'green' : 'rgb(243, 21, 21)', 
                              fontWeight: 'bold' 
                            }}>
                              {getOrderStatus(order)}
                            </span>
                          </div>
                          <div>
                            <span style={{ color: 'black' }}>Thanh toán: </span>
                            <span style={{ 
                              color: isPaidOrder ? 'green' : 'rgb(255, 66, 78)', 
                              fontWeight: 'bold' 
                            }}>
                              {isPaidOrder ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                          </div>
                          {order?.createdAt && (
                            <div style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
                              Đặt ngày: {new Date(order.createdAt).toLocaleString('vi-VN')}
                            </div>
                          )}
                        </WrapperStatus>
                        
                        {renderProduct(order?.orderItems)}
                        
                        <WrapperFooterItem>
                          <div>
                            <span style={{ color: 'rgb(255, 66, 78)', fontSize: '16px', fontWeight: 500 }}>
                              Tổng tiền: {formatPrice(order?.totalPrice)}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            {canCancel && (
                              <Button
                                danger
                                loading={isCurrentlyCancelling}
                                onClick={() => showCancelConfirm(order?._id, shortId)}
                                style={{
                                  height: '36px',
                                  borderRadius: '4px',
                                }}
                              >
                                Hủy đơn hàng
                              </Button>
                            )}
                            <ButtonComponent
                              onClick={() => handleDetailsOrder(order?._id)}
                              size={40}
                              styleButton={{
                                height: '36px',
                                background: 'rgb(13, 92, 182)',
                                border: 'none',
                                borderRadius: '4px',
                              }}
                              textButton={'Xem chi tiết'}
                              styleTextButton={{ color: '#fff', fontSize: '14px' }}
                            />
                          </div>
                        </WrapperFooterItem>
                      </WrapperItemOrder>
                    );
                  })}
                </WrapperListOrder>
                
                {/* Pagination */}
                {totalOrders > pageSize && (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    marginTop: '30px',
                    padding: '20px 0'
                  }}>
                    <Pagination
                      current={currentPage}
                      total={totalOrders}
                      pageSize={pageSize}
                      onChange={handlePageChange}
                      showSizeChanger={false}
                      showQuickJumper={false}
                      showTotal={(total, range) => 
                        `${range[0]}-${range[1]} của ${total} đơn hàng`
                      }
                      style={{
                        backgroundColor: 'white',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}
                    />
                  </div>
                )}
              </>
            ) : (
              <Empty 
                description="Bạn chưa có đơn hàng nào" 
                style={{ 
                  backgroundColor: 'white', 
                  padding: '40px', 
                  borderRadius: '4px', 
                  margin: '20px auto', 
                  maxWidth: '950px' 
                }}
              />
            )}
          </div>
        </WrapperContainer>
      </Loading>
    </>
  );
};

export default MyOrder;