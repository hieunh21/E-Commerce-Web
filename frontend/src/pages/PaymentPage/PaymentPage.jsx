import React, { useEffect, useState } from 'react';
import { Row, Col, Form, Input, Radio, Button, message, Divider, List, Avatar, Card, Typography, Modal } from 'antd';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent';
import * as OrderService from '../../services/OrderService';
import { clearCartAfterPayment } from '../../redux/slides/orderSlide';
import { QRCodeSVG } from 'qrcode.react';

const { Title, Text } = Typography;

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [showQR, setShowQR] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [createdOrderId, setCreatedOrderId] = useState(null);
  
  // Lấy thông tin từ Redux store
  const order = useSelector((state) => state.order);
  const user = useSelector((state) => state.user);
  
  // Lấy thông tin từ location state nếu có
  const orderData = location.state || {};
  const orderItems = orderData.orderItems || order.orderItems;
  const shippingAddress = orderData.shippingAddress || order.shippingAddress;
  const shippingFee = orderData.shippingFee || 30000; // Phí vận chuyển mặc định
  
  // Tính tổng tiền hàng
  const calculateSubtotal = () => {
    return orderItems.reduce((total, item) => total + (item.price * item.amount), 0);
  };
  
  // Tính tổng thanh toán
  const calculateTotal = () => {
    return calculateSubtotal() + shippingFee;
  };
  
  // Kiểm tra user đăng nhập chưa
  useEffect(() => {
    if (!user?.email) {
      message.warning('Vui lòng đăng nhập để tiếp tục thanh toán');
      navigate('/sign-in');
    }
    
    if (!orderItems || orderItems.length === 0) {
      message.warning('Không có sản phẩm để thanh toán');
      navigate('/order');
    }
  }, [user, orderItems, navigate]);

  // Xử lý đếm ngược khi hiển thị QR
  useEffect(() => {
    let timer;
    if (showQR && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (showQR && countdown === 0) {
      // Khi đếm ngược kết thúc, đóng QR và xác nhận thanh toán
      handlePaymentSuccess();
    }
    
    return () => clearTimeout(timer);
  }, [showQR, countdown]);
  
  // Format giá hiển thị
  const formatPrice = (price) => {
    if (!price && price !== 0) return '0 VNĐ';
    const formatter = new Intl.NumberFormat('vi-VN');
    return `${formatter.format(price)} VNĐ`;
  };
  
  // Xử lý đặt hàng
  const handlePlaceOrder = async () => {
    if (!user?.email) {
      message.warning('Vui lòng đăng nhập để đặt hàng');
      navigate('/sign-in');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Chuẩn bị dữ liệu đơn hàng
      const orderPayload = {
        userId: user.id,
        orderItems: orderItems,
        shippingAddress: shippingAddress,
        paymentMethod: paymentMethod,
        totalPrice: calculateTotal(),
        shippingPrice: shippingFee,
        // Đối với thanh toán banking, đánh dấu đã thanh toán sau khi QR code được xử lý
        isPaid: paymentMethod === 'banking' ? false : false
      };
      
      // Gọi API tạo đơn hàng
      const response = await OrderService.createOrder(orderPayload, user.access_token);
      
      if (response.status === "OK") {
        const orderId = response.data?._id;
        setCreatedOrderId(orderId);
        
        if (paymentMethod === 'banking') {
          // Hiển thị QR code nếu chọn chuyển khoản
          setShowQR(true);
          setCountdown(5);
        } else {
          // Thanh toán COD - xóa giỏ hàng và chuyển đến trang đặt hàng thành công
          // Xóa toàn bộ giỏ hàng
          dispatch(clearCartAfterPayment());
          // Chuyển đến trang đặt hàng thành công
          handleOrderSuccess(orderId);
        }
      } else {
        throw new Error(response.message || "Đặt hàng thất bại");
      }
    } catch (error) {
      message.error(error.message || "Đặt hàng thất bại, vui lòng thử lại sau");
      setIsSubmitting(false);
    }
  };
  
  // Xử lý khi thanh toán thành công
  const handlePaymentSuccess = async () => {
    try {
      setShowQR(false);
      
      // Cập nhật trạng thái thanh toán của đơn hàng
      if (createdOrderId) {
        const response = await OrderService.confirmPayment(createdOrderId, user.access_token);
        
        if (response.status === "OK") {
          message.success("Thanh toán thành công!");
          
          // Xóa toàn bộ giỏ hàng
          dispatch(clearCartAfterPayment());
          
          // Chuyển đến trang đặt hàng thành công với isPaid = true
          handleOrderSuccess(createdOrderId, true);
        } else {
          throw new Error(response.message || "Xác nhận thanh toán thất bại");
        }
      } else {
        throw new Error("Không tìm thấy mã đơn hàng");
      }
    } catch (error) {
      message.error(error.message || "Xác nhận thanh toán thất bại, vui lòng liên hệ CSKH");
      setIsSubmitting(false);
    }
  };
  
  // Chuyển đến trang đặt hàng thành công
  const handleOrderSuccess = (orderId, isPaid = false) => {
    navigate('/order-success', { 
      state: { 
        orderData: {
          _id: orderId || Math.random().toString(36).substring(2, 10),
          orderItems: orderItems,
          shippingAddress: shippingAddress,
          paymentMethod: paymentMethod,
          totalPrice: calculateTotal(),
          shippingPrice: shippingFee,
          isPaid: paymentMethod === 'banking' ? true : isPaid
        },
        orderInfo: {
          fullName: shippingAddress.fullName,
          address: shippingAddress.address,
          phone: shippingAddress.phone,
          totalPrice: calculateTotal(),
          paymentMethod: paymentMethod === "cod" ? "Thanh toán khi nhận hàng" : "Chuyển khoản",
          isPaid: paymentMethod === 'banking' ? true : isPaid
        }
      }
    });
  };
  
  // Quay lại trang đặt hàng
  const handleGoBack = () => {
    navigate('/order');
  };
  
  return (
    <>
      <HeaderComponent />
      <div style={{ background: '#f5f5fa', padding: '20px 0', minHeight: '100vh' }}>
        <div style={{ width: '1270px', margin: '0 auto' }}>
          <Title level={3}>Thanh toán</Title>
          
          <Row gutter={16}>
            <Col span={16}>
              <Card title="Địa chỉ giao hàng" style={{ marginBottom: '20px' }}>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Người nhận:</strong> {shippingAddress?.fullName}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Số điện thoại:</strong> {shippingAddress?.phone}
                </div>
                <div>
                  <strong>Địa chỉ:</strong> {shippingAddress?.address}
                </div>
              </Card>
              
              <Card title="Danh sách sản phẩm" style={{ marginBottom: '20px' }}>
                <List
                  itemLayout="horizontal"
                  dataSource={orderItems}
                  renderItem={item => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Avatar src={item.image} shape="square" size={64} />}
                        title={item.name}
                        description={
                          <>
                            <Text>Số lượng: {item.amount}</Text>
                            <br />
                            <Text>Giá: {formatPrice(item.price)}</Text>
                          </>
                        }
                      />
                      <div>
                        {formatPrice(item.price * item.amount)}
                      </div>
                    </List.Item>
                  )}
                />
              </Card>
              
              <Card title="Phương thức thanh toán">
                <Radio.Group 
                  onChange={(e) => setPaymentMethod(e.target.value)} 
                  value={paymentMethod}
                  style={{ width: '100%' }}
                >
                  <Radio value="cod" style={{ display: 'block', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <img 
                        src="https://cdn-icons-png.flaticon.com/512/2331/2331895.png" 
                        alt="COD" 
                        style={{ width: '32px', marginRight: '10px' }} 
                      />
                      <div>
                        <div>Thanh toán khi nhận hàng (COD)</div>
                        <div style={{ fontSize: '12px', color: '#888' }}>Thanh toán bằng tiền mặt khi nhận hàng</div>
                      </div>
                    </div>
                  </Radio>
                  <Radio value="banking" style={{ display: 'block' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <img 
                        src="https://cdn-icons-png.flaticon.com/512/2767/2767243.png" 
                        alt="Banking" 
                        style={{ width: '32px', marginRight: '10px' }} 
                      />
                      <div>
                        <div>Chuyển khoản ngân hàng</div>
                        <div style={{ fontSize: '12px', color: '#888' }}>Chuyển khoản qua ngân hàng</div>
                      </div>
                    </div>
                  </Radio>
                </Radio.Group>
              </Card>
            </Col>
            
            <Col span={8}>
              <Card title="Tổng thanh toán">
                <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                  <div>Tạm tính</div>
                  <div>{formatPrice(calculateSubtotal())}</div>
                </div>
                <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                  <div>Phí vận chuyển</div>
                  <div>{formatPrice(shippingFee)}</div>
                </div>
                <Divider />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
                  <div>Tổng cộng</div>
                  <div style={{ color: 'red' }}>{formatPrice(calculateTotal())}</div>
                </div>
                
                <div style={{ marginTop: '20px' }}>
                  <ButtonComponent
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting}
                    size={40}
                    styleButton={{
                      background: 'rgb(255, 57, 69)',
                      height: '48px',
                      width: '100%',
                      border: 'none',
                      borderRadius: '4px',
                      margin: '10px 0'
                    }}
                    textButton={"Đặt hàng"}
                    styleTextButton={{ color: 'white', fontSize: '16px', fontWeight: '500' }}
                  />
                  <Button 
                    onClick={handleGoBack} 
                    style={{ width: '100%' }}
                  >
                    Quay lại
                  </Button>
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      </div>

      {/* Modal hiển thị QR Code */}
      <Modal
        title="Quét mã QR để thanh toán"
        visible={showQR}
        footer={null}
        closable={false}
        centered
      >
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <QRCodeSVG 
            value={`Thanh toán đơn hàng: ${calculateTotal()} VNĐ`} 
            size={200} 
          />
          <div style={{ marginTop: '20px', fontWeight: 'bold' }}>
            {formatPrice(calculateTotal())}
          </div>
          <div style={{ marginTop: '10px', color: '#ff4d4f', fontWeight: 'bold' }}>
            Tự động xác nhận sau: {countdown}s
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PaymentPage;