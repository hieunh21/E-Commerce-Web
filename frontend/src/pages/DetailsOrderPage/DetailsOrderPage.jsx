import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import * as OrderService from '../../services/OrderService';
import Loading from '../../components/LoadingComponent/Loading';
import { convertPrice } from '../../utils';
import { WrapperStatus, WrapperStatusOrderItem, WrapperHeaderOrderDetais, WrapperAllOrderDetail } from './style';
import { Button, Form, Input, message, Modal } from 'antd';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import { ExclamationCircleFilled } from '@ant-design/icons';

const { confirm } = Modal;

const DetailsOrderPage = () => {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;

  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const orderItems = useMemo(() => {
    return orderDetails?.orderItems || []
  }, [orderDetails?.orderItems]);

  const accessToken = useMemo(() => {
    return state?.token || localStorage.getItem('access_token')
  }, [state?.token]);
  
  // Lấy và định dạng ID đơn hàng rút gọn
  const shortOrderId = useMemo(() => {
    if (!orderDetails?._id) return 'N/A';
    
    const idString = String(orderDetails._id);
    if (idString.length > 6) {
      return idString.substring(idString.length - 6);
    }
    return idString;
  }, [orderDetails?._id]);
  
  useEffect(() => {
    if (!params.id || !accessToken) {
      if (!accessToken) {
        message.warning("Vui lòng đăng nhập để xem chi tiết đơn hàng");
        navigate('/sign-in');
      } else {
        setErrorMsg('Không tìm thấy ID đơn hàng');
      }
      return;
    }
    
    const fetchOrderDetails = async () => {
      setLoading(true);
      try {
        const res = await OrderService.getOrderDetails(params.id, accessToken);
        
        if (res?.status === "OK") {
          // Check if data is in res.data or res.data.data format
          if (res.data?.data) {
            setOrderDetails(res.data.data);
          } else {
            setOrderDetails(res.data);
          }
          setErrorMsg('');
        } else {
          message.error(res?.message || "Không thể tải chi tiết đơn hàng");
          setErrorMsg(res?.message || "Không thể tải chi tiết đơn hàng");
        }
      } catch (error) {
        message.error("Đã xảy ra lỗi khi tải chi tiết đơn hàng");
        setErrorMsg(error.message || "Đã xảy ra lỗi khi tải chi tiết đơn hàng");
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrderDetails();
  }, [params.id, accessToken, navigate]);

  const showCancelConfirm = () => {
    if (!orderDetails?._id) {
      message.error("Không tìm thấy thông tin đơn hàng");
      return;
    }
    
    confirm({
      title: 'Xác nhận hủy đơn hàng',
      icon: <ExclamationCircleFilled style={{ color: '#ff4d4f' }} />,
      content: `Bạn có chắc chắn muốn hủy đơn hàng #${shortOrderId} không? Hành động này không thể hoàn tác.`,
      okText: 'Hủy đơn hàng',
      okType: 'danger',
      cancelText: 'Giữ lại',
      onOk() {
        handleCancelOrder();
      },
    });
  };

  const handleCancelOrder = async () => {
    if (!orderDetails?._id) {
      message.error("Không tìm thấy thông tin đơn hàng");
      return;
    }

    try {
      setCancellingOrder(true);
      setLoading(true);
      const res = await OrderService.cancelOrder(orderDetails._id, accessToken);
      if (res?.status === "OK") {
        message.success("Hủy đơn hàng thành công");
        // Update the order details to reflect cancellation
        setOrderDetails(prev => ({...prev, isCancelled: true}));
      } else {
        message.error(res?.message || "Không thể hủy đơn hàng");
      }
    } catch (error) {
      message.error("Đã xảy ra lỗi khi hủy đơn hàng");
    } finally {
      setLoading(false);
      setCancellingOrder(false);
    }
  };

  const getOrderStatus = () => {
    // Ưu tiên sử dụng status từ database nếu có
    if (orderDetails?.status) {
      switch (orderDetails.status) {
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
    if (orderDetails?.isCancelled) return "Đã hủy";
    if (orderDetails?.isDelivered) return "Đã giao hàng";
    if (orderDetails?.isPaid && !orderDetails?.isDelivered) return "Đang giao hàng";
    return "Đang xử lý";
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return '0 VNĐ';
    const formatter = new Intl.NumberFormat('vi-VN');
    return `${formatter.format(price)} VNĐ`;
  };

  const renderProduct = () => {
    if (!orderItems || orderItems.length === 0) {
      return <div style={{ padding: '10px', textAlign: 'center' }}>Không có sản phẩm nào</div>;
    }
    
    return orderItems.map((order) => {
  return (
        <WrapperHeaderOrderDetais key={order?._id || order?.product}>
                    <img
                      src={order?.image}
                      style={{
                        width: '70px',
                        height: '70px',
                        objectFit: 'cover',
                        border: '1px solid rgb(238, 238, 238)',
                        padding: '2px',
                      }}
            alt={order?.name}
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
                      {order?.name}
                    </div>
          <span style={{ fontSize: '13px', color: '#242424', marginLeft: '10px' }}>x{order?.amount || 1}</span>
          <span style={{ fontSize: '13px', color: '#242424', marginLeft: 'auto' }}>{formatPrice(order?.price)}</span>
        </WrapperHeaderOrderDetais>
      );
    });
  };

  const renderFooter = () => {
    if (!orderDetails) return null;
    // Logic hủy đơn hàng: COD chỉ được coi là đã thanh toán khi completed
    const paymentMethod = orderDetails.paymentMethod || '';
    const isPaidOrder = orderDetails.isPaid || 
                       (paymentMethod === 'banking') ||
                       (paymentMethod === 'cod' && orderDetails.status === 'completed') ||
                       (paymentMethod === 'later_money' && orderDetails.status === 'completed');
    const canCancel = !orderDetails.isDelivered && !isPaidOrder && !orderDetails.isCancelled;
    
    return (
      <div style={{ marginTop: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <span>Phương thức thanh toán: </span>
            <span style={{ fontWeight: 'bold' }}>{orderDetails.paymentMethod || 'COD'}</span>
          </div>
          <div>
            <span style={{ color: 'rgb(255, 66, 78)', fontSize: '16px', fontWeight: 500 }}>
              Tổng tiền: {formatPrice(orderDetails.totalPrice)}
            </span>
          </div>
        </div>
        
        {canCancel && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <Button 
              danger
              loading={cancellingOrder}
              onClick={showCancelConfirm}
              style={{
                borderRadius: '4px',
                height: '36px'
              }}
            >
              Hủy đơn hàng
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <HeaderComponent />
      <Loading isLoading={loading}>
        <div style={{ width: '100%', height: '100%', background: '#f5f5fa' }}>
          <div style={{ width: '1270px', margin: '0 auto', padding: '20px 0' }}>
            <h2>Chi tiết đơn hàng</h2>
            {errorMsg ? (
              <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '4px',
                textAlign: 'center',
                color: 'red'
              }}>
                {errorMsg}
              </div>
            ) : orderDetails ? (
              <WrapperAllOrderDetail>
                <WrapperStatus>
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
                        Đơn hàng #{shortOrderId}
                      </span>
                      <span style={{ fontSize: '14px', color: '#505050' }}>
                        Đặt ngày: {new Date(orderDetails?.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    
                    <div style={{ marginTop: '10px' }}>
                      <span style={{ color: 'black' }}>Trạng thái: </span>
                      <span style={{ 
                        color: orderDetails.isCancelled ? 'gray' : orderDetails.isDelivered ? 'green' : 'rgb(243, 21, 21)', 
                        fontWeight: 'bold' 
                      }}>
                        {getOrderStatus()}
                      </span>
                    </div>
                    
                    <div>
                      <span style={{ color: 'black' }}>Thanh toán: </span>
                      <span style={{ 
                        color: (() => {
                          const paymentMethod = orderDetails.paymentMethod || '';
                          const isPaidOrder = orderDetails.isPaid || 
                                             (paymentMethod === 'banking') ||
                                             (paymentMethod === 'cod' && orderDetails.status === 'completed') ||
                                             (paymentMethod === 'later_money' && orderDetails.status === 'completed');
                          return isPaidOrder ? 'green' : 'rgb(255, 66, 78)';
                        })(), 
                        fontWeight: 'bold' 
                      }}>
                        {(() => {
                          const paymentMethod = orderDetails.paymentMethod || '';
                          const isPaidOrder = orderDetails.isPaid || 
                                             (paymentMethod === 'banking') ||
                                             (paymentMethod === 'cod' && orderDetails.status === 'completed') ||
                                             (paymentMethod === 'later_money' && orderDetails.status === 'completed');
                          return isPaidOrder ? 'Đã thanh toán' : 'Chưa thanh toán';
                        })()}
                      </span>
                    </div>
                  </div>
                </WrapperStatus>
                
                <WrapperStatusOrderItem>
                  <div style={{ width: '100%' }}>
                    <div style={{ margin: '15px 0', fontWeight: 'bold', fontSize: '16px' }}>Thông tin nhận hàng</div>
                    <div>
                      <div>Tên người nhận: {orderDetails?.shippingAddress?.fullName}</div>
                      <div>Địa chỉ: {orderDetails?.shippingAddress?.address}</div>
                      <div>Số điện thoại: {orderDetails?.shippingAddress?.phone}</div>
                    </div>
                    <div style={{ margin: '15px 0', fontWeight: 'bold', fontSize: '16px' }}>
                      Danh sách sản phẩm
                    </div>
                    {renderProduct()}
                    {renderFooter()}
                  </div>
                </WrapperStatusOrderItem>
              </WrapperAllOrderDetail>
            ) : (
              <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '4px',
                textAlign: 'center'
              }}>
                Đang tải thông tin đơn hàng...
              </div>
            )}
            <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'flex-start' }}>
              <Button
                onClick={() => navigate('/my-order')}
                style={{
                  background: 'rgb(13, 92, 182)',
                  color: '#fff',
                  border: 'none',
                  height: '38px',
                  borderRadius: '4px',
                }}
              >
                Trở về đơn hàng của tôi
              </Button>
            </div>
        </div>
      </div>
    </Loading>
    </>
  );
};

export default DetailsOrderPage;