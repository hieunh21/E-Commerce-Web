import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Breadcrumb, Spin } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import ProductDetailsComponent from "../../components/ProductDetailsComponent/ProductDetailsComponent";
import HeaderComponent from "../../components/HeaderComponent/HeaderComponent";
import * as ProductService from "../../services/ProductService";

const ProductDetailsPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [ratingUpdated, setRatingUpdated] = useState(false);

    const fetchProductDetails = useCallback(async () => {
        if (!id) return;
        
        try {
            setLoading(true);
            setError(null);
            const response = await ProductService.getProductById(id);
            if (response.status === 'OK') {
                setProduct(response.data);
            } else {
                setError("Không thể tải thông tin sản phẩm");
            }
        } catch (err) {
            setError("Đã xảy ra lỗi khi tải thông tin sản phẩm");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProductDetails();
    }, [fetchProductDetails, ratingUpdated]);

    // Hàm xử lý khi có đánh giá mới
    const handleRatingUpdate = (newRating) => {
        setRatingUpdated(prev => !prev); // Đảo ngược giá trị để kích hoạt useEffect
    };

    return (
        <>
            <HeaderComponent />
            <div style={{ padding: "0 120px", background: "#efefef", minHeight: "100vh" }}>
                <Breadcrumb 
                    style={{ margin: "10px 0", fontSize: "14px" }}
                    items={[
                        {
                            title: <Link to="/"><HomeOutlined /> Trang chủ</Link>,
                        },
                        {
                            title: <Link to={`/type/${product?.type}`}>{product?.type}</Link>,
                        },
                        {
                            title: product?.name || 'Chi tiết sản phẩm',
                        },
                    ]}
                />
                
                {loading ? (
                    <div style={{ display: "flex", justifyContent: "center", margin: "100px 0" }}>
                        <Spin size="large" />
                    </div>
                ) : error ? (
                    <div style={{ textAlign: "center", margin: "100px 0", color: "red" }}>
                        {error}
                    </div>
                ) : (
                    <ProductDetailsComponent 
                        product={product} 
                        onRatingChanged={handleRatingUpdate}
                    />
                )}
            </div>
        </>
    );
};

export default ProductDetailsPage;