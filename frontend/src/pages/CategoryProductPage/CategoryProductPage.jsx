import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { Row, Col, Pagination, Spin, Empty, Typography, Breadcrumb } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import HeaderComponent from '../../components/HeaderComponent/HeaderComponent';
import CardComponent from '../../components/CardComponent/CardComponent';
import CategoryFilter from '../../components/CategoryFilter';
import * as ProductService from '../../services/ProductService';
import * as CategoryService from '../../services/CategoryService';

const { Title } = Typography;

const CategoryProductPage = () => {
  const { categoryId } = useParams();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 4,
    total: 0
  });

  // Lấy thông tin danh mục và sản phẩm khi component được load hoặc categoryId thay đổi
  useEffect(() => {
    if (categoryId) {
      fetchCategoryInfo(categoryId);
      fetchProducts(categoryId, pagination.pageSize, pagination.current);
    }
  }, [categoryId, pagination.current]);

  // Lấy thông tin danh mục
  const fetchCategoryInfo = async (id) => {
    try {
      const response = await CategoryService.getCategoryById(id);
      if (response.status === 'OK') {
        setCategory(response.data);
      }
    } catch (error) {
      // Error fetching category info
    }
  };

  // Lấy danh sách sản phẩm theo danh mục
  const fetchProducts = async (catId, limit, page) => {
    try {
      setLoading(true);
      const response = await ProductService.getProductsByCategory(catId, limit, page);
      if (response.status === 'OK') {
        setProducts(response.data.data || []);
        setPagination({
          ...pagination,
          total: response.data.total || 0,
          current: response.data.currentPage || 1
        });
      }
    } catch (error) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Xử lý khi thay đổi trang
  const handlePageChange = (page) => {
    setPagination({
      ...pagination,
      current: page
    });
  };

  // Xử lý khi chọn danh mục khác từ filter
  const handleCategorySelect = (newCategoryId) => {
    // Sử dụng window.location để đảm bảo load lại trang với danh mục mới
    window.location.href = `/category/${newCategoryId}`;
  };

  // Lấy tiêu đề trang
  const getPageTitle = () => {
    if (category) {
      return `Sản phẩm ${category.name}`;
    }
    return 'Danh sách sản phẩm theo danh mục';
  };

  return (
    <>
      <HeaderComponent />
      <div style={{ width: "100%", backgroundColor: "#efefef", padding: "20px 0" }}>
        <div style={{ width: "1270px", margin: "0 auto" }}>
          <Breadcrumb 
            style={{ margin: "10px 0", fontSize: "14px" }}
            items={[
              {
                title: <Link to="/"><HomeOutlined /> Trang chủ</Link>,
              },
              {
                title: 'Danh mục',
              },
              {
                title: category?.name || 'Đang tải...',
              },
            ]}
          />

          <Row gutter={[20, 20]}>
            <Col span={5}>
              <CategoryFilter onCategorySelect={handleCategorySelect} />
            </Col>
            <Col span={19}>
              <div style={{ 
                background: '#fff', 
                padding: '20px', 
                borderRadius: '4px',
                minHeight: '400px'
              }}>
                <Title level={2} style={{ margin: "0 0 20px", textAlign: "left" }}>
                  {getPageTitle()}
                </Title>
                
                {loading ? (
                  <div style={{ textAlign: "center", margin: "100px 0" }}>
                    <Spin size="large" />
                  </div>
                ) : products.length > 0 ? (
                  <>
                    <Row gutter={[16, 16]}>
                      {products.map((product) => (
                        <Col span={6} key={product.id}>
                          <CardComponent product={product} />
                        </Col>
                      ))}
                    </Row>
                    
                    <div style={{ 
                      display: "flex", 
                      justifyContent: "center", 
                      margin: "30px 0" 
                    }}>
                      <Pagination 
                        current={pagination.current} 
                        pageSize={pagination.pageSize}
                        total={pagination.total}
                        onChange={handlePageChange}
                        showSizeChanger={false}
                      />
                    </div>
                  </>
                ) : (
                  <Empty 
                    description={`Không có sản phẩm nào trong danh mục này`} 
                    style={{ margin: "100px 0" }} 
                  />
                )}
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
};

export default CategoryProductPage; 