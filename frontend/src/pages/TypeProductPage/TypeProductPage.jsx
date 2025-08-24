import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import NavbarComponent from "../../components/NavbarComponent/NavbarComponent";
import CardComponent from "../../components/CardComponent/CardComponent";
import { Col, Pagination, Row, Spin, Empty, Input, Space } from "antd";
import { WrapperNavbar, WrapperProducts } from "./style";
import * as ProductService from "../../services/ProductService";
import * as CategoryService from "../../services/CategoryService";
import { SearchOutlined } from "@ant-design/icons";
import HeaderComponent from "../../components/HeaderComponent/HeaderComponent";

const { Search } = Input;

const TypeProductPage = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // Lấy từ khóa tìm kiếm từ URL nếu có
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const keyword = searchParams.get('keyword');
    setSearchKeyword(keyword || "");
  }, [location.search]);

  // Lấy thông tin danh mục
  useEffect(() => {
    if (type) {
      fetchCategoryInfo();
    }
  }, [type]);

  // Lấy sản phẩm khi thay đổi danh mục hoặc trang
  useEffect(() => {
    fetchProducts();
  }, [type, pagination.current, searchKeyword]);

  // Lấy thông tin danh mục
  const fetchCategoryInfo = async () => {
    try {
      const response = await CategoryService.getCategoryById(type);
      if (response?.status === 'OK') {
        setCategory(response.data);
      }
    } catch (error) {
      // Error fetching category info
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      let response;
      
      if (searchKeyword) {
        // Tìm kiếm sản phẩm theo từ khóa, có thể lọc thêm theo danh mục nếu đang ở trang danh mục
        if (type) {
          // Tạo filter object để tìm kiếm trong danh mục cụ thể
          const filters = {
            category_id: type,
            priceRange: [0, 0],
            stockRange: [0, 0],
            keyword: searchKeyword
          };
          
          // Gọi API filter với cả danh mục và từ khóa
          response = await ProductService.filterProducts(
            filters, 
            pagination.pageSize, 
            pagination.current
          );
        } else {
          // Tìm kiếm theo từ khóa nếu không có danh mục
          response = await ProductService.searchProducts(
            searchKeyword, 
            pagination.pageSize, 
            pagination.current
          );
        }
      } else if (type) {
        // Nếu chỉ có danh mục, không có từ khóa
        response = await ProductService.getProductsByCategory(
          type, 
          pagination.pageSize, 
          pagination.current
        );
      } else {
        // Lấy tất cả sản phẩm nếu không có từ khóa và danh mục
        response = await ProductService.getAllProducts(
          pagination.pageSize, 
          pagination.current
        );
      }

      if (response?.status === 'OK') {
        // Kiểm tra và lọc ra các sản phẩm có dữ liệu hợp lệ
        const validProducts = (response.data.data || []).filter(product => product && product.id);
        
        setProducts(validProducts);
        setPagination(prev => ({
          ...prev,
          total: response.data.total || 0
        }));
      } else {
        setProducts([]);
      }
    } catch (error) {
      setProducts([]); 
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({
      ...prev,
      current: page
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Xử lý tên hiển thị cho danh mục
  const getDisplayCategoryName = () => {
    if (!type) return "Tất cả sản phẩm";
    return category?.name || "Danh mục sản phẩm";
  };

  // Xử lý tìm kiếm
  const handleSearch = (value) => {
    if (!value.trim()) {
      setSearchKeyword("");
      setPagination(prev => ({ ...prev, current: 1 }));
      
      // Điều hướng lại URL để xóa query param keyword
      if (type) {
        navigate(`/type/${type}`);
      } else {
        navigate('/');
      }
      return;
    }
    
    setSearchKeyword(value.trim());
    setPagination(prev => ({ ...prev, current: 1 }));
    
    // Cập nhật URL để bao gồm từ khóa tìm kiếm
    if (type) {
      navigate(`/type/${type}?keyword=${encodeURIComponent(value.trim())}`);
    } else {
      navigate(`/?keyword=${encodeURIComponent(value.trim())}`);
    }
  };

  // Tạo tiêu đề trang dựa vào danh mục và từ khóa tìm kiếm
  const getPageTitle = () => {
    if (searchKeyword && type) {
      return `Tìm kiếm "${searchKeyword}" trong ${getDisplayCategoryName()}`;
    } else if (searchKeyword) {
      return `Kết quả tìm kiếm cho "${searchKeyword}"`;
    } else if (type) {
      return `Sản phẩm ${getDisplayCategoryName()}`;
    } else {
      return "Tất cả sản phẩm";
    }
  };

  return (
    <>
      <HeaderComponent onSearch={handleSearch} />
      <div style={{ width: "100%", background: "#efefef" }}>
        <div style={{ width: "1270px", margin: "0 auto" }}>
          <Row style={{ flexWrap: "nowrap", paddingTop: "10px" }}>
            <WrapperNavbar span={4}>
              <NavbarComponent />
            </WrapperNavbar>
            <Col span={20}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>{getPageTitle()}</h2>
              </div>
              
              {loading ? (
                <div style={{ textAlign: "center", margin: "40px 0" }}>
                  <Spin size="large" />
                </div>
              ) : products.length > 0 ? (
                <>
                  <WrapperProducts>
                    {products.map((product) => (
                      <CardComponent key={product.id} product={product} />
                    ))}
                  </WrapperProducts>
                  
                  <Pagination
                    current={pagination.current}
                    pageSize={pagination.pageSize}
                    total={pagination.total}
                    onChange={handlePageChange}
                    style={{ textAlign: "center", marginTop: "20px", marginBottom: "20px" }}
                  />
                </>
              ) : (
                <Empty 
                  description={
                    searchKeyword 
                      ? `Không tìm thấy sản phẩm nào cho "${searchKeyword}"${type ? ` trong ${getDisplayCategoryName()}` : ''}`
                      : `Không có sản phẩm nào${type ? ` thuộc danh mục ${getDisplayCategoryName()}` : ''}`
                  } 
                  style={{ margin: "40px 0" }} 
                />
              )}
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
};

export default TypeProductPage;