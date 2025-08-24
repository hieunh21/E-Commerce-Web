import React, { useState, useEffect } from "react";
import { StyleNameProduct, WrapperDiscountText, WrapperCardStyle, WrapperPriceText, WrapperReportText } from "./style";
import { useNavigate } from "react-router-dom";
import { Rate } from "antd";

const CardComponent = ({ product = {} }) => {
  const navigate = useNavigate();
  const [productRating, setProductRating] = useState(product?.rating || 0);
  
  // Cập nhật rating khi product thay đổi
  useEffect(() => {
    setProductRating(product?.rating || 0);
  }, [product?.rating]);

  const handleNavigateToProductDetail = () => {
    if (!product || !product.id) {
      return;
    }
    navigate(`/product-details/${product.id}`);
  };

  // Format giá hiển thị với dấu phân cách hàng nghìn
  const formatPrice = (price) => {
    if (!price && price !== 0) return '0';
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  // Tính giá sau khi giảm giá
  const calculateDiscountedPrice = (price, discount) => {
    if (!price || !discount) return price || 0;
    return price - (price * discount / 100);
  };

  // Lấy đường dẫn hình ảnh hoặc sử dụng ảnh mặc định
  const getImageUrl = (imageUrl) => {
    return imageUrl || 'https://via.placeholder.com/200x200?text=No+Image';
  };

  // Nếu không có dữ liệu sản phẩm, hiển thị card trống
  if (!product) {
    return (
      <WrapperCardStyle
        hoverable
        headStyle={{ width: '200px', height: '200px' }}
        style={{ width: 200 }}
        bodyStyle={{ padding: "10px" }}
        cover={<img alt="Sản phẩm trống" src='https://via.placeholder.com/200x200?text=No+Data' />}
      >
        <StyleNameProduct>Sản phẩm không có dữ liệu</StyleNameProduct>
      </WrapperCardStyle>
    );
  }

  return (
    <WrapperCardStyle
      hoverable
      headStyle={{ width: '200px', height: '200px' }}
      style={{ width: 200 }}
      bodyStyle={{ padding: "10px" }}
      cover={<img alt={product.name || 'Sản phẩm'} src={getImageUrl(product.image)} />}
      onClick={handleNavigateToProductDetail}
    >
      <StyleNameProduct>{product.name || 'Sản phẩm'}</StyleNameProduct>
      
      <WrapperReportText>
        {productRating > 0 ? (
          <Rate disabled defaultValue={productRating} allowHalf style={{ fontSize: '14px' }} />
        ) : (
          <span style={{ fontSize: '12px', color: '#888', fontStyle: 'italic' }}>
            Chưa có đánh giá
          </span>
        )}
      </WrapperReportText>
      
      <WrapperPriceText>
        {product.discount > 0 ? (
          <>
            <span style={{ marginRight: '8px' }}>
              {formatPrice(calculateDiscountedPrice(product.price, product.discount))} VNĐ
            </span>
            <WrapperDiscountText>
              -{product.discount}%
            </WrapperDiscountText>
          </>
        ) : (
          <span style={{ marginRight: '8px' }}>
            {formatPrice(product.price || 0)} VNĐ
          </span>
        )}
      </WrapperPriceText>
    </WrapperCardStyle>
  );
};

export default CardComponent;