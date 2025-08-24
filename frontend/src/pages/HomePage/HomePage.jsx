// filepath: e:\Web ban hang\frontend\src\pages\HomePage\HomePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Spin, Pagination, Empty, Typography, Button, Dropdown } from 'antd';
import { AppstoreOutlined, DownOutlined } from '@ant-design/icons';
import { WrapperButtonMore, WrapperProducts } from "./style";
import SliderComponent from "../../components/SliderComponent/SliderComponent";
import slider1 from "../../assets/images/slider1.png";
import slider2 from "../../assets/images/slider2.png";
import slider3 from "../../assets/images/slider3.png";
import CardComponent from "../../components/CardComponent/CardComponent";
import HeaderComponent from "../../components/HeaderComponent/HeaderComponent";
import * as ProductService from "../../services/ProductService";
import * as CategoryService from "../../services/CategoryService";

const { Title } = Typography;

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { type } = useParams(); // Lấy loại sản phẩm từ URL nếu có
  const [allCategories, setAllCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0
  });
  const [selectedType, setSelectedType] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Lấy danh sách tất cả danh mục từ cơ sở dữ liệu
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);
        const response = await CategoryService.getCategoriesWithProductCount();
        if (response.status === 'OK') {
          // Sắp xếp theo số lượng sản phẩm giảm dần
          const sortedCategories = response.data.sort((a, b) => b.product_count - a.product_count);
          // Lưu lại tất cả danh mục cho dropdown
          setAllCategories(sortedCategories);
        }
      } catch (error) {
        // Error fetching categories
      } finally {
        setCategoryLoading(false);
      }
    };
    
    fetchCategories();
  }, []);

  // Lấy từ khóa tìm kiếm từ URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const keyword = searchParams.get('keyword');
    setSearchKeyword(keyword || "");
  }, [location.search]);

  useEffect(() => {
    if (type === "Iphone") {
      setSelectedType("iPhone");
    } else {
      setSelectedType(type || "");
    }
  }, [type]);

  // Lấy danh sách sản phẩm
  useEffect(() => {
    fetchProducts();
  }, [pagination.current, selectedType, searchKeyword]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let response;

      // Chuẩn hóa loại sản phẩm (iPhone thay vì Iphone)
      const normalizedType = selectedType === "Iphone" ? "iPhone" : selectedType;

      // Tạo đối tượng filters để lọc sản phẩm
      const filters = {
        type: normalizedType || "",
        priceRange: [minPrice, maxPrice],
        stockRange: [0, 0]
      };

      // Tìm category_id tương ứng với selectedType
      const selectedCategory = allCategories.find(c => c.name === normalizedType);
      if (selectedCategory) {
        filters.category_id = selectedCategory.id;
      }

      if (searchKeyword) {
        // Tìm kiếm sản phẩm theo từ khóa
        response = await ProductService.searchProducts(searchKeyword, pagination.pageSize, pagination.current);
      } else if (selectedCategory) {
        // Sử dụng API getProductsByCategory nếu có category
        response = await ProductService.getProductsByCategory(selectedCategory.id, pagination.pageSize, pagination.current);
      } else if (normalizedType || minPrice > 0 || maxPrice > 0) {
        // Sử dụng API filter nếu có bất kỳ bộ lọc nào được áp dụng
        response = await ProductService.filterProducts(filters, pagination.pageSize, pagination.current);
      } else {
        // Lấy tất cả sản phẩm
        response = await ProductService.getAllProducts(pagination.pageSize, pagination.current);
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
      setProducts([]); // Đặt mảng sản phẩm rỗng trong trường hợp lỗi
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (categoryId, categoryName) => {
    navigate(`/category/${categoryId}`);
    setSelectedType(categoryName);
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({
      ...prev,
      current: page
    }));
  };

  const handleLoadMore = () => {
    setPagination(prev => ({
      ...prev,
      pageSize: prev.pageSize + 5
    }));
    fetchProducts();
  };

  const handleSearch = (value) => {
    if (!value.trim()) {
      setSearchKeyword("");
      setPagination(prev => ({ ...prev, current: 1 }));
      navigate('/');
      return;
    }
    
    // Nếu value trùng với một trong các tên danh mục (không phân biệt hoa thường)
    const lowerCaseValue = value.trim().toLowerCase();
    const matchingCategory = allCategories.find(category => 
      category.name.toLowerCase() === lowerCaseValue
    );
    
    if (matchingCategory) {
      // Điều hướng đến trang danh mục sản phẩm
      navigate(`/category/${matchingCategory.id}`);
    } else {
      // Tìm kiếm theo từ khóa
      setSearchKeyword(value.trim());
      setPagination(prev => ({ ...prev, current: 1 }));
      navigate(`/?keyword=${encodeURIComponent(value.trim())}`);
    }
  };

  const handleCategoryClick = (category) => {
    handleNavigate(category.id, category.name);
  };

  // Tạo tiêu đề trang dựa vào loại sản phẩm hoặc từ khóa tìm kiếm
  const getPageTitle = () => {
    if (searchKeyword) {
      return `Kết quả tìm kiếm cho "${searchKeyword}"`;
    } else if (selectedType) {
      const categoryName = allCategories.find(c => c.name === selectedType)?.name || selectedType;
      return `Sản phẩm ${categoryName}`;
    } else {
      return "Sản Phẩm Mới Nhất";
    }
  };

  // Generate dropdown menu items from all categories
  const categoryMenu = {
    items: allCategories.map(category => ({
      key: category.id,
      label: (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{category.name}</span>
          {category.product_count > 0 && (
            <span style={{ marginLeft: '10px', color: '#999' }}>
              ({category.product_count})
            </span>
          )}
        </div>
      ),
    })),
    onClick: ({ key }) => {
      const category = allCategories.find(c => c.id === parseInt(key));
      if (category) {
        handleCategoryClick(category);
      }
    },
  };

  return (
    <>
      <HeaderComponent onSearch={handleSearch} />
      <div style={{ width: "1270px", margin: "0 auto" }}>
        <div style={{ display: 'flex', alignItems: 'center', margin: '15px 0' }}>
          <Dropdown menu={categoryMenu} placement="bottom" disabled={categoryLoading}>
            <Button 
              type="primary" 
              icon={<AppstoreOutlined />} 
              style={{ 
                marginRight: '15px',
                backgroundColor: '#c92127',
                color: 'white',
                border: 'none',
                fontWeight: 'bold',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
              }}
              loading={categoryLoading}
            >
              Danh mục <DownOutlined style={{ fontSize: '12px', marginLeft: '5px' }} />
            </Button>
          </Dropdown>
        </div>
      </div>
      <div className="body" style={{ width: "100%", backgroundColor: "#efefef", paddingBottom: "20px" }}>
        <div id="container" style={{ width: "1270px", margin: "0 auto" }}>
          {!searchKeyword && !selectedType && (
            <SliderComponent arrImages={[slider1, slider2, slider3]} />
          )}
          
          <Title level={2} style={{ margin: "20px 0", textAlign: "center" }}>
            {getPageTitle()}
          </Title>
          
          {loading ? (
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <Spin size="large" />
            </div>
          ) : (
            <>
              {products && products.length > 0 ? (
                <WrapperProducts>
                  {products.map((product) => (
                    <CardComponent key={product.id} product={product} />
                  ))}
                </WrapperProducts>
              ) : (
                <Empty 
                  description={searchKeyword ? `Không tìm thấy sản phẩm nào cho "${searchKeyword}"` : "Không có sản phẩm nào"} 
                  style={{ margin: "40px 0" }} 
                />
              )}
            </>
          )}
          
          {/* {products && products.length > 0 && (
            <div style={{ width: "100%", display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <WrapperButtonMore
                textButton="Xem thêm"
                type="outline"
                styleButton={{
                  border: "1px solid rgb(11, 116, 229)",
                  color: "rgb(11, 116, 229)",
                  width: "240px",
                  height: "38px",
                  borderRadius: "4px",
                }}
                styleTextButton={{ fontWeight: 500 }}
                onClick={handleLoadMore}
              />
            </div>
          )} */}
          
          {products && products.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", margin: "30px 0 10px" }}>
              <Pagination 
                current={pagination.current} 
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HomePage;