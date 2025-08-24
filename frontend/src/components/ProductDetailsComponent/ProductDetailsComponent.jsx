import { Col, Row, Image, InputNumber, Rate, Divider, Tag, message } from "antd";
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { PlusOutlined, StarFilled, MinusOutlined } from "@ant-design/icons";
import { WrapperAddressProduct, WrapperBtnQualityProduct, WrapperInputNumber, WrapperPriceProduct, WrapperPriceTextProduct, WrapperQualityProduct, WrapperStyleColImage, WrapperStyleImageSmall, WrapperStyleNameProduct, WrapperStyleTextSell } from "./style";
import ButtonComponent from "../ButtonComponent/ButtonComponent";
import { useNavigate } from "react-router-dom";
import { addToCartAPI, resetCart } from "../../redux/slides/orderSlide";
import CommentSection from "../CommentSection/CommentSection";

const ProductDetailsComponent = ({ product, onRatingChanged }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [quantity, setQuantity] = useState(1);
    const [productRating, setProductRating] = useState(product?.rating || 0);
    const user = useSelector((state) => state.user);

    // Cập nhật productRating khi product.rating thay đổi
    useEffect(() => {
        setProductRating(product?.rating || 0);
    }, [product?.rating]);

    // Nếu sản phẩm chưa được tải
    if (!product) {
        return <div>Đang tải thông tin sản phẩm...</div>;
    }

    // Format giá hiển thị
    const formatPrice = (price) => {
        return price ? new Intl.NumberFormat('vi-VN').format(price) : '0';
    };

    // Tính giá sau khi giảm giá
    const calculateDiscountedPrice = (price, discount) => {
        if (!price) return 0;
        return price - (price * discount / 100);
    };

    // Hiển thị hình ảnh
    const productImage = product.image || 'https://via.placeholder.com/300x300?text=No+Image';
    
    // Tạo ảnh thumbnail - trong thực tế sẽ có nhiều ảnh từ API
    const thumbnails = Array(6).fill(product.image || 'https://via.placeholder.com/80x80?text=No+Image');

    const handleAddToCart = () => {
        if (!user?.access_token) {
            message.warning("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
            navigate('/sign-in');
            return;
        }
        
        // Tính giá cuối cùng sau khi áp dụng giảm giá
        const finalPrice = product.discount > 0 
            ? calculateDiscountedPrice(product.price, product.discount)
            : product.price;
            
        // Tạo đối tượng sản phẩm cho giỏ hàng
        const orderItem = {
            product: product.id,
            name: product.name,
            image: productImage,
            amount: quantity,
            price: finalPrice,
            discount: product.discount || 0,
            countInStock: product.count_in_stock || 0
        };
        
        // Thêm vào giỏ hàng qua API (thay vì trực tiếp thay đổi redux)
        dispatch(addToCartAPI(orderItem))
            .unwrap()
            .then(() => {
                message.success("Đã thêm sản phẩm vào giỏ hàng");
            })
            .catch((error) => {
                message.error(error || "Không thể thêm vào giỏ hàng");
            });
    };

    const handleBuyNow = () => {
        if (!user?.access_token) {
            message.warning("Vui lòng đăng nhập để mua sản phẩm");
            navigate('/sign-in');
            return;
        }
        
        // Tính giá cuối cùng sau khi áp dụng giảm giá
        const finalPrice = product.discount > 0 
            ? calculateDiscountedPrice(product.price, product.discount)
            : product.price;
            
        // Tạo đối tượng sản phẩm cho giỏ hàng
        const orderItem = {
            product: product.id,
            name: product.name,
            image: productImage,
            amount: quantity,
            price: finalPrice,
            discount: product.discount || 0,
            countInStock: product.count_in_stock || 0
        };
        
        // Xóa giỏ hàng hiện tại và thêm sản phẩm mới
        dispatch(resetCart());
        
        // Thêm vào giỏ hàng qua API
        dispatch(addToCartAPI(orderItem))
            .unwrap()
            .then(() => {
                // Chuyển đến trang đặt hàng
                navigate('/order');
            })
            .catch((error) => {
                message.error(error || "Không thể thêm sản phẩm vào giỏ hàng");
            });
    };

    const handleIncreaseQuantity = () => {
        if (quantity < (product.count_in_stock || 1)) {
            setQuantity(prev => prev + 1);
        }
    };

    const handleDecreaseQuantity = () => {
        setQuantity(prev => (prev > 1 ? prev - 1 : 1));
    };

    const onChangeQuantity = (value) => {
        setQuantity(value);
    };

    const handleChangeAddress = () => {
        navigate('/profile-user');
    };

    // Hàm để cập nhật rating của sản phẩm khi có đánh giá mới
    const handleRatingUpdate = (newRating) => {
        setProductRating(newRating);
        // Thông báo cho component cha biết rating đã thay đổi
        if (onRatingChanged) {
            onRatingChanged(newRating);
        }
    };

    // Kiểm tra xem người dùng đã đăng nhập chưa và có địa chỉ không
    const isLoggedIn = !!user?.access_token;
    const userAddress = user?.address;

    return (
        <div>
            <Row style={{ padding: "16px", background: "#fff", borderRadius: "4px", boxShadow: "0 2px 4px rgb(0 0 0 / 10%)" }}>
                <Col span={10} style={{ borderRight: "1px solid #e5e5e5", paddingRight: "8px" }}>
                    <Image src={productImage} alt={product.name} preview={true} />
                    <div>
                        <Row style={{ paddingTop: "10px", justifyContent: "space-between" }}>
                            {thumbnails.map((thumb, index) => (
                                <WrapperStyleColImage key={index} span={4}>
                                    <WrapperStyleImageSmall src={thumb} alt={`${product.name} thumbnail ${index}`} preview={false} />
                                </WrapperStyleColImage>
                            ))}
                        </Row>
                    </div>
                </Col>
                <Col span={14} style={{ padding: "0 20px" }}>
                    <WrapperStyleNameProduct>{product.name}</WrapperStyleNameProduct>
                    <div>
                        {productRating > 0 ? (
                        <Rate disabled value={productRating} allowHalf />
                        ) : (
                            <span style={{ fontSize: '14px', color: '#888', fontStyle: 'italic' }}>
                                Chưa có đánh giá
                            </span>
                        )}
                    </div>
                    
                    <WrapperPriceProduct>
                        {product.discount > 0 ? (
                            <>
                                <WrapperPriceTextProduct>
                                    {formatPrice(calculateDiscountedPrice(product.price, product.discount))} VNĐ
                                </WrapperPriceTextProduct>
                                <Tag color="red">-{product.discount}%</Tag>
                                <span style={{ textDecoration: 'line-through', color: '#999', marginLeft: '10px' }}>
                                    {formatPrice(product.price)} VNĐ
                                </span>
                            </>
                        ) : (
                            <WrapperPriceTextProduct>{formatPrice(product.price)} VNĐ</WrapperPriceTextProduct>
                        )}
                    </WrapperPriceProduct>
                    
                    <Divider />
                    
                    <div style={{ margin: '10px 0' }}>
                        <h3>Mô tả sản phẩm</h3>
                        <p>{product.description || 'Không có mô tả cho sản phẩm này.'}</p>
                    </div>
                    
                    <Divider />
                    
                    <WrapperAddressProduct>
                        <span>Giao đến </span>
                        {isLoggedIn && userAddress ? (
                            <>
                                <span className="address">{userAddress}</span>
                                <span className='change-address' onClick={handleChangeAddress}> - Đổi địa chỉ</span>
                            </>
                        ) : (
                            <>
                                <span className="address">{isLoggedIn ? 'Chưa có địa chỉ' : 'Vui lòng đăng nhập'}</span>
                                <span 
                                    className='change-address' 
                                    onClick={() => navigate(isLoggedIn ? '/profile-user' : '/sign-in')}
                                > 
                                    - {isLoggedIn ? 'Thêm địa chỉ' : 'Đăng nhập'}
                                </span>
                            </>
                        )}
                    </WrapperAddressProduct>
                    
                    <div style={{ margin: "10px 0 20px", padding: "10px 0", borderTop: "1px solid #e5e5e5", borderBottom: "1px solid #e5e5e5" }}>
                        <div style={{ marginBottom: '10px' }}>Số lượng ({product.count_in_stock || 0} sản phẩm có sẵn)</div>
                        <WrapperQualityProduct>
                            <button 
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                                onClick={handleDecreaseQuantity}
                                disabled={quantity <= 1}
                            >
                                <MinusOutlined style={{ color: quantity <= 1 ? '#ccc' : '#000', fontSize: '20px' }} />
                            </button>
                            <WrapperInputNumber 
                                value={quantity} 
                                onChange={onChangeQuantity} 
                                size="small" 
                                min={1} 
                                max={product.count_in_stock || 1}
                            />
                            <button 
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                                onClick={handleIncreaseQuantity}
                                disabled={quantity >= (product.count_in_stock || 1)}
                            >
                                <PlusOutlined style={{ color: quantity >= (product.count_in_stock || 1) ? '#ccc' : '#000', fontSize: '20px' }} />
                            </button>
                        </WrapperQualityProduct>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <ButtonComponent
                            bordered={false}
                            size={50}
                            styleButton={{
                                background: 'rgb(255, 57, 69)',
                                height: '48px',
                                width: '200px',
                                border: 'none',
                                borderRadius: '4px',
                            }}
                            textButton={"Mua ngay"}
                            styleTextButton={{ color: 'white', fontSize: '16px', fontWeight: '500' }}
                            onClick={handleBuyNow}
                            disabled={product.count_in_stock <= 0}
                        />
                        <ButtonComponent
                            size={50}
                            styleButton={{
                                background: '#fff',
                                height: '48px',
                                width: '200px',
                                border: '1px solid rgb(13, 92, 182)',
                                borderRadius: '4px',
                            }}
                            textButton={"Thêm vào giỏ hàng"}
                            styleTextButton={{ color: 'rgb(13, 92, 182)', fontSize: '16px' }}
                            onClick={handleAddToCart}
                            disabled={product.count_in_stock <= 0}
                        />
                    </div>
                    
                    {product.count_in_stock <= 0 && (
                        <div style={{ color: 'red', marginTop: '10px' }}>
                            Sản phẩm hiện đã hết hàng
                        </div>
                    )}
                </Col>
            </Row>
            <CommentSection productId={product.id} onRatingUpdate={handleRatingUpdate} />
        </div>
    );
};

export default ProductDetailsComponent;