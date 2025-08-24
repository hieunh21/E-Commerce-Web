import React, { useState, useEffect } from "react";
import { Checkbox, InputNumber, Button, Row, Col, Form, Input, Radio, message, Empty, Popconfirm, Card, Divider, Badge } from "antd";
import { DeleteOutlined, MinusOutlined, PlusOutlined, UserOutlined, HomeOutlined, PhoneOutlined, ClearOutlined, ShoppingCartOutlined, ShoppingOutlined } from "@ant-design/icons";
import { WrapperCountOrder, WrapperInfo, WrapperItemOrder, WrapperLeft, WrapperListOrder, WrapperPriceDiscount, WrapperRight, WrapperStyleHeader, WrapperTotal } from "./style";
import ButtonComponent from "../../components/ButtonComponent/ButtonComponent";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCartAPI, updateCartItemAPI, clearCartAPI, fetchUserCart, setOrderSuccess, setShippingAddress, setPaymentMethod } from "../../redux/slides/orderSlide";
import * as OrderService from "../../services/OrderService";
import HeaderComponent from "../../components/HeaderComponent/HeaderComponent";

const OrderPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const order = useSelector((state) => state.order);
    const user = useSelector((state) => state.user);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [shippingForm] = Form.useForm();
    const [selectedItems, setSelectedItems] = useState([]);

    // Kiểm tra người dùng đã đăng nhập chưa
    useEffect(() => {
        if (!user?.access_token) {
            message.warning("Vui lòng đăng nhập để tiếp tục đặt hàng");
            navigate("/sign-in");
            return;
        }
        
        // Lấy giỏ hàng từ API khi component được mount
        dispatch(fetchUserCart());
        
        // Nếu có thông tin địa chỉ từ user, điền vào form shipping
        if (user?.address) {
            shippingForm.setFieldsValue({
                fullName: user.name || "",
                phone: user.phone || "",
                address: user.address || "",
                paymentMethod: "cod" // Mặc định thanh toán khi nhận hàng
            });
        }
    }, [user, navigate, shippingForm, dispatch]);

    // Format giá hiển thị
    const formatPrice = (price) => {
        if (!price && price !== 0) return '0';
        const formatter = new Intl.NumberFormat('vi-VN');
        return formatter.format(price);
    };

    // Tính tổng tiền của các sản phẩm được chọn
    const calculateTotal = () => {
        const selectedProducts = order.orderItems.filter(item => 
            selectedItems.includes(item.product));
        
        return selectedProducts.reduce((total, item) => 
            total + (item.price * item.amount), 0);
    };

    // Tính phí ship (mặc định là 30,000 VNĐ)
    const shippingFee = 30000;

    // Tổng thanh toán = tổng tiền sản phẩm + phí ship
    const totalPayment = calculateTotal() + shippingFee;

    // Xử lý khi nhấn vào checkbox "Chọn tất cả"
    const handleOnChangeCheckAll = (e) => {
        if (e.target.checked) {
            // Nếu checked, chọn tất cả sản phẩm
            const allProductIds = order.orderItems.map(item => item.product);
            setSelectedItems(allProductIds);
        } else {
            // Nếu unchecked, bỏ chọn tất cả
            setSelectedItems([]);
        }
    };

    // Xử lý khi nhấn vào checkbox của từng sản phẩm
    const handleOnChangeCheckItem = (productId) => {
        if (selectedItems.includes(productId)) {
            // Nếu sản phẩm đã được chọn, bỏ chọn nó
            setSelectedItems(prev => prev.filter(id => id !== productId));
        } else {
            // Nếu sản phẩm chưa được chọn, thêm vào danh sách
            setSelectedItems(prev => [...prev, productId]);
        }
    };

    // Cập nhật số lượng sản phẩm
    const handleChangeCount = (productId, value) => {
        dispatch(updateCartItemAPI({ productId, amount: value }))
            .unwrap()
            .catch((error) => {
                message.error("Không thể cập nhật số lượng sản phẩm");
            });
    };

    // Xóa sản phẩm khỏi giỏ hàng
    const handleRemoveItem = (productId, productName) => {
        dispatch(removeFromCartAPI(productId))
            .unwrap()
            .then(() => {
                // Cập nhật lại danh sách sản phẩm được chọn
                setSelectedItems(prev => prev.filter(id => id !== productId));
                message.success(`Đã xóa sản phẩm "${productName}" khỏi giỏ hàng`);
            })
            .catch((error) => {
                message.error("Không thể xóa sản phẩm khỏi giỏ hàng");
            });
    };

    // Xóa tất cả sản phẩm khỏi giỏ hàng
    const handleClearCart = () => {
        dispatch(clearCartAPI())
            .unwrap()
            .then(() => {
                setSelectedItems([]);
                message.success("Đã xóa tất cả sản phẩm trong giỏ hàng");
            })
            .catch((error) => {
                message.error("Không thể xóa giỏ hàng");
            });
    };

    // Xử lý đặt hàng
    const handlePlaceOrder = async () => {
        try {
            // Kiểm tra đã chọn sản phẩm nào chưa
            if (selectedItems.length === 0) {
                message.warning("Vui lòng chọn ít nhất một sản phẩm để đặt hàng");
                return;
            }

            // Validate form thông tin giao hàng
            await shippingForm.validateFields();
            const values = shippingForm.getFieldsValue();
            
            // Lưu thông tin giao hàng và phương thức thanh toán vào Redux
            dispatch(setShippingAddress({
                fullName: values.fullName,
                phone: values.phone,
                address: values.address
            }));
            dispatch(setPaymentMethod(values.paymentMethod));
            
            // Chuyển đến trang thanh toán với thông tin đơn hàng và sản phẩm đã chọn
            navigate('/payment', {
                state: {
                    orderItems: order.orderItems.filter(item => selectedItems.includes(item.product)),
                    shippingAddress: {
                        fullName: values.fullName,
                        phone: values.phone,
                        address: values.address
                    },
                    paymentMethod: values.paymentMethod,
                    totalPrice: calculateTotal(),
                    shippingFee: shippingFee
                }
            });
        } catch (error) {
            message.error("Vui lòng kiểm tra lại thông tin giao hàng");
        }
    };

    return (
        <>
            <HeaderComponent />
            <div style={{ background: "#f5f5f5", padding: "30px 0", minHeight: "100vh" }}>
                <div style={{ maxWidth: "1270px", margin: "0 auto", padding: "0 15px" }}>
                    <Card 
                        style={{ marginBottom: '24px' }}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <ShoppingCartOutlined style={{ fontSize: '24px', marginRight: '10px', color: '#1890ff' }} />
                                    <span style={{ fontSize: '20px', fontWeight: 'bold' }}>Giỏ hàng của bạn</span>
                                </div>
                                {order.orderItems.length > 0 && (
                                    <Popconfirm
                                        title="Xóa giỏ hàng"
                                        description="Bạn có chắc chắn muốn xóa tất cả sản phẩm trong giỏ hàng?"
                                        onConfirm={handleClearCart}
                                        okText="Có"
                                        cancelText="Không"
                                        okButtonProps={{ danger: true }}
                                    >
                                        <Button danger icon={<ClearOutlined />}>
                                            Xóa tất cả
                                        </Button>
                                    </Popconfirm>
                                )}
                            </div>
                        }
                    >
                        {order.orderItems.length > 0 ? (
                            <>
                                <Row gutter={[24, 24]}>
                                    <Col span={24}>
                    <WrapperLeft>
                        <WrapperStyleHeader>
                                                <span style={{ display: 'inline-block', width: '300px' }}>
                                                    <Checkbox 
                                                        onChange={handleOnChangeCheckAll}
                                                        checked={selectedItems.length === order.orderItems.length && order.orderItems.length > 0}
                                                    >
                                                        <span style={{ marginLeft: '10px' }}>
                                                            Tất cả (<Badge count={order.orderItems.length} style={{ backgroundColor: '#1890ff' }} />)
                                                        </span>
                                                    </Checkbox>
                            </span>
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span>Đơn giá</span>
                                <span>Số lượng</span>
                                <span>Thành tiền</span>
                                                    <span>Thao tác</span>
                            </div>
                        </WrapperStyleHeader>
                        <WrapperListOrder>
                                                {order.orderItems.map(item => (
                                                    <WrapperItemOrder key={item.product}>
                                                        <div style={{ width: '300px', display: 'flex', alignItems: 'center' }}>
                                                            <Checkbox 
                                                                checked={selectedItems.includes(item.product)}
                                                                onChange={() => handleOnChangeCheckItem(item.product)}
                                                            />
                                                            <img 
                                                                src={item.image} 
                                                                style={{ width: '80px', height: '80px', marginLeft: '10px', objectFit: 'cover' }} 
                                                                alt={item.name} 
                                                            />
                                                            <div style={{ marginLeft: '15px', width: '180px' }}>
                                                                <div className="product-name" style={{ 
                                                                    fontSize: '14px', 
                                                                    fontWeight: '500',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    display: '-webkit-box',
                                                                    WebkitLineClamp: 2,
                                                                    WebkitBoxOrient: 'vertical'
                                                                }}>
                                                                    {item.name}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                            <div style={{ width: '100px', textAlign: 'center' }}>
                                                                <div style={{ fontSize: '15px', color: '#1890ff', fontWeight: '500' }}>
                                                                    {formatPrice(item.price)} VNĐ
                                    </div>
                                                                {item.discount > 0 && (
                                            <WrapperPriceDiscount>
                                                                        -{item.discount}%
                                            </WrapperPriceDiscount>
                                                                )}
                                                            </div>
                                        <WrapperCountOrder>
                                                                <button 
                                                                    onClick={() => handleChangeCount(item.product, Math.max(1, item.amount - 1))}
                                                                >
                                                                    <MinusOutlined style={{ color: item.amount <= 1 ? '#ccc' : '#000', fontSize: '12px' }} />
                                            </button>
                                                                <InputNumber 
                                                                    value={item.amount} 
                                                                    min={1} 
                                                                    max={item.countInStock} 
                                                                    onChange={(value) => handleChangeCount(item.product, value)} 
                                                                    controls={false}
                                                                    style={{ width: '36px', border: 'none', textAlign: 'center' }}
                                                                />
                                                                <button 
                                                                    onClick={() => handleChangeCount(item.product, Math.min(item.countInStock, item.amount + 1))}
                                                                >
                                                                    <PlusOutlined style={{ color: item.amount >= item.countInStock ? '#ccc' : '#000', fontSize: '12px' }} />
                                            </button>
                                        </WrapperCountOrder>
                                                            <div style={{ width: '120px', color: 'rgb(255, 66, 78)', fontSize: '15px', fontWeight: '600', textAlign: 'center' }}>
                                                                {formatPrice(item.price * item.amount)} VNĐ
                                                            </div>
                                                            <div style={{ width: '120px', textAlign: 'center' }}>
                                                                <Popconfirm
                                                                    title="Xóa sản phẩm"
                                                                    description={`Bạn có chắc chắn muốn xóa sản phẩm "${item.name}" khỏi giỏ hàng?`}
                                                                    onConfirm={() => handleRemoveItem(item.product, item.name)}
                                                                    okText="Có"
                                                                    cancelText="Không"
                                                                    okButtonProps={{ danger: true }}
                                                                    placement="left"
                                                                >
                                                                    <Button 
                                                                        type="primary"
                                                                        danger
                                                                        size="middle"
                                                                        style={{ 
                                                                            borderRadius: '4px',
                                                                            fontWeight: 'bold',
                                                                            width: '80px'
                                                                        }}
                                                                    >
                                                                        <DeleteOutlined /> Xóa
                                                                    </Button>
                                                                </Popconfirm>
                                                            </div>
                                    </div>
                                </WrapperItemOrder>
                            ))}
                        </WrapperListOrder>
                                            <div style={{ marginTop: '20px' }}>
                                                <Button 
                                                    icon={<ShoppingOutlined />} 
                                                    onClick={() => navigate('/')}
                                                >
                                                    Tiếp tục mua sắm
                                                </Button>
                                            </div>
                    </WrapperLeft>
                                    </Col>
                                </Row>
                                
                                <Row gutter={[24, 24]} style={{ marginTop: '20px' }}>
                                    <Col span={24}>
                                        <Card title={
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <UserOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                                <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Thông tin đặt hàng</span>
                                            </div>
                                        }>
                                            <Row gutter={16}>
                                                <Col span={16}>
                            <WrapperInfo>
                                                        <Form 
                                                            form={shippingForm} 
                                                            layout="vertical"
                                                            initialValues={{
                                                                paymentMethod: "cod"
                                                            }}
                                                        >
                                                            <Row gutter={16}>
                                                                <Col span={12}>
                                                                    <Form.Item
                                                                        name="fullName"
                                                                        rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
                                                                    >
                                                                        <Input 
                                                                            placeholder="Họ và tên người nhận" 
                                                                            prefix={<UserOutlined style={{ color: '#1890ff' }} />} 
                                                                            size="large"
                                                                        />
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col span={12}>
                                                                    <Form.Item
                                                                        name="phone"
                                                                        rules={[
                                                                            { required: true, message: 'Vui lòng nhập số điện thoại' },
                                                                            { pattern: /^[0-9]{10}$/, message: 'Số điện thoại không hợp lệ' }
                                                                        ]}
                                                                    >
                                                                        <Input 
                                                                            placeholder="Số điện thoại" 
                                                                            prefix={<PhoneOutlined style={{ color: '#1890ff' }} />} 
                                                                            size="large"
                                                                        />
                                                                    </Form.Item>
                                                                </Col>
                                                            </Row>
                                                            <Form.Item
                                                                name="address"
                                                                rules={[{ required: true, message: 'Vui lòng nhập địa chỉ giao hàng' }]}
                                                            >
                                                                <Input.TextArea 
                                                                    placeholder="Địa chỉ giao hàng" 
                                                                    rows={3}
                                                                    style={{ resize: 'none' }}
                                                                />
                                                            </Form.Item>
                                                            
                                                            {/* <Divider />
                                                            
                                                            <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center' }}>
                                                                <ShoppingCartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                                                Phương thức thanh toán
                                                            </h3>
                                                            <Form.Item name="paymentMethod">
                                                                <Radio.Group style={{ width: '100%' }}>
                                                                    <Radio 
                                                                        value="cod" 
                                                                        style={{ 
                                                                            display: 'block', 
                                                                            padding: '12px', 
                                                                            border: '1px solid #f0f0f0', 
                                                                            borderRadius: '8px', 
                                                                            marginBottom: '10px' 
                                                                        }}
                                                                    >
                                                                        Thanh toán khi nhận hàng
                                                                    </Radio>
                                                                    <Radio 
                                                                        value="banking"
                                                                        style={{ 
                                                                            display: 'block', 
                                                                            padding: '12px', 
                                                                            border: '1px solid #f0f0f0', 
                                                                            borderRadius: '8px' 
                                                                        }}
                                                                    >
                                                                        Chuyển khoản ngân hàng
                                                                    </Radio>
                                                                </Radio.Group>
                                                            </Form.Item> */}
                                                        </Form>
                                                    </WrapperInfo>
                                                </Col>
                                                <Col span={8}>
                                                    <WrapperTotal>
                                                        <div>
                                                            <span>Tạm tính ({selectedItems.length} sản phẩm):</span>
                                                            <span style={{ color: '#333', fontWeight: '500' }}>{formatPrice(calculateTotal())} VNĐ</span>
                                    </div>
                                                        <div>
                                                            <span>Phí vận chuyển:</span>
                                                            <span style={{ color: '#333', fontWeight: '500' }}>{formatPrice(shippingFee)} VNĐ</span>
                                    </div>
                                                        <div>
                                                            <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Tổng cộng:</span>
                                                            <span style={{ color: 'rgb(254, 56, 52)', fontSize: '20px', fontWeight: 'bold' }}>
                                                                {formatPrice(totalPayment)} VNĐ
                                </span>
                        </div>
                        <ButtonComponent
                                                            bordered={false}
                                                            size={50}
                            styleButton={{
                                background: 'rgb(255, 57, 69)',
                                                                height: '48px',
                                width: '100%',
                                border: 'none',
                                                                borderRadius: '8px',
                                                                margin: '20px 0 0'
                                                            }}
                                                            onClick={handlePlaceOrder}
                                                            textButton={"Tiến hành đặt hàng"}
                                                            styleTextButton={{ color: 'white', fontSize: '16px', fontWeight: '500' }}
                                                            disabled={selectedItems.length === 0 || isSubmitting}
                                                        />
                                                    </WrapperTotal>
                                                </Col>
                                            </Row>
                                        </Card>
                                    </Col>
                                </Row>
                            </>
                        ) : (
                            <Empty 
                                description="Giỏ hàng của bạn đang trống" 
                                style={{ padding: '40px 0' }}
                            >
                                <Button 
                                    type="primary" 
                                    icon={<ShoppingOutlined />}
                                    onClick={() => navigate('/')}
                                    style={{ marginTop: '20px' }}
                                >
                                    Tiếp tục mua sắm
                                </Button>
                            </Empty>
                        )}
                    </Card>
                </div>
            </div>
        </>
    );
};

export default OrderPage;