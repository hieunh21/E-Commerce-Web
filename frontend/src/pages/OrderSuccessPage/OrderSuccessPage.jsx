import React, { useEffect } from 'react';
import { Lable, WrapperInfo, WrapperContainer, WrapperValue, WrapperItemOrder, WrapperItemOrderInfo } from './style';
import Loading from '../../components/LoadingComponent/Loading';
import { useLocation, useNavigate } from 'react-router-dom';
import { orderContant } from '../../contant';
import { Button, Row, Col, Empty } from 'antd';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import { useDispatch } from 'react-redux';
import { clearCartAfterPayment } from '../../redux/slides/orderSlide';

const OrderSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = location;

  // Sử dụng useEffect để kiểm tra dữ liệu đơn hàng và chuyển hướng nếu không có
  useEffect(() => {
    if (!state || (!state.orderData && !state.orderInfo)) {
      navigate('/');
    } else {
      // Khi đến trang thành công với thông tin đơn hàng hợp lệ,
      // xóa giỏ hàng để đảm bảo không còn sản phẩm nào trong giỏ
      dispatch(clearCartAfterPayment());
    }
  }, [state, navigate, dispatch]);

  // Tránh lỗi khi không có dữ liệu
  if (!state || (!state.orderData && !state.orderInfo)) {
    return null;
  }

  const orderData = state.orderData || {};
  const orderInfo = state.orderInfo || {};

  const formatPrice = (price) => {
    if (price === undefined || price === null) {
      return '0 VNĐ';
    }
    return new Intl.NumberFormat('vi-VN').format(price) + ' VNĐ';
  };

  const handleNavigateToMyOrder = () => {
    navigate('/my-order');
  };

  const handleContinueShopping = () => {
    navigate('/');
  };

  return (
    <>
      <HeaderComponent />
      <div style={{ background: '#f5f5fa', width: '100%', minHeight: '100vh', padding: '20px 0' }}>
        <Loading isLoading={false}>
          <div style={{ width: '1270px', margin: '0 auto' }}>
            <Row>
              <Col span={24}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#52c41a' }}>
                    <span>✓</span> Đặt hàng thành công
                  </div>
                </div>
              </Col>
            </Row>
            
            <WrapperContainer>
              <WrapperInfo>
                <div>
                  <Lable>Thông tin đơn hàng</Lable>
                  <WrapperValue>
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Mã đơn hàng: </span>
                      <span>{typeof orderData?._id === 'string' ? orderData._id.substring(0, 8) : (orderData?._id?.toString?.() || 'Chưa có mã')}</span>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Người nhận: </span>
                      <span>{orderData?.shippingAddress?.fullName || orderInfo?.fullName || ''}</span>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Số điện thoại: </span>
                      <span>{orderData?.shippingAddress?.phone || orderInfo?.phone || ''}</span>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Địa chỉ: </span>
                      <span>{orderData?.shippingAddress?.address || orderInfo?.address || ''}</span>
                    </div>
                  </WrapperValue>
                </div>
              </WrapperInfo>
              
              <WrapperInfo>
                <div>
                  <Lable>Phương thức thanh toán</Lable>
                  <WrapperValue>
                    {orderData?.paymentMethod === 'cod' || orderInfo?.paymentMethod === 'Thanh toán khi nhận hàng' 
                      ? 'Thanh toán khi nhận hàng' 
                      : 'Chuyển khoản ngân hàng'}
                  </WrapperValue>
                </div>
              </WrapperInfo>
              
              <WrapperItemOrderInfo>
                <Lable>Chi tiết đơn hàng</Lable>
                {(orderData?.orderItems || []).map((item) => (
                  <WrapperItemOrder key={item?._id || item?.product}>
                    <div style={{ width: '500px', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: '77px', height: '79px', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          width: 260,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontSize: '17px',
                        }}
                      >
                        {item.name}
                      </div>
                    </div>
                    <div
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <span>
                        <span style={{ fontSize: '17px', color: '#242424' }}>Giá tiền: {formatPrice(item.price)}</span>
                      </span>
                      <span>
                        <span style={{ fontSize: '17px', color: '#242424' }}>Số lượng: {item.amount}</span>
                      </span>
                    </div>
                  </WrapperItemOrder>
                ))}
              </WrapperItemOrderInfo>
              
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: '100%',
                  marginTop: '20px',
                }}
              >
                <div style={{ fontSize: '22px', color: 'red', marginBottom: '20px' }}>
                  Tổng tiền: {formatPrice(orderData?.totalPrice || orderInfo?.totalPrice || 0)}
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <Button type="primary" onClick={handleNavigateToMyOrder}>
                    Xem đơn hàng của tôi
                  </Button>
                  <Button onClick={handleContinueShopping}>
                    Tiếp tục mua sắm
                  </Button>
                </div>
              </div>
            </WrapperContainer>
          </div>
        </Loading>
      </div>
    </>
  );
};

export default OrderSuccessPage;

 