import React, { useState, useEffect } from 'react';
import { Card, List, Skeleton, Empty, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import * as CategoryService from '../../services/CategoryService';

const { Title } = Typography;

const CategoryFilter = ({ onCategorySelect }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await CategoryService.getCategoriesWithProductCount();
      if (response.status === 'OK') {
        setCategories(response.data || []);
      }
    } catch (error) {
      // Error fetching categories
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category.id);
    
    if (onCategorySelect) {
      onCategorySelect(category.id);
    } else {
      // Nếu không có hàm callback, điều hướng đến trang hiển thị sản phẩm theo danh mục
      navigate(`/category/${category.id}`, { state: { categoryName: category.name } });
    }
  };

  if (loading) {
    return (
      <Card title="Danh mục sản phẩm" bordered={false}>
        <Skeleton active paragraph={{ rows: 5 }} />
      </Card>
    );
  }

  if (categories.length === 0) {
    return (
      <Card title="Danh mục sản phẩm" bordered={false}>
        <Empty description="Không có danh mục nào" />
      </Card>
    );
  }

  return (
    <Card title="Danh mục sản phẩm" bordered={false}>
      <List
        dataSource={categories}
        renderItem={(category) => (
          <List.Item 
            onClick={() => handleCategoryClick(category)}
            style={{ 
              cursor: 'pointer', 
              padding: '8px 16px',
              backgroundColor: selectedCategory === category.id ? '#f0f0f0' : 'transparent',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {category.image && (
                <img 
                  src={category.image} 
                  alt={category.name}
                  style={{ 
                    width: 30, 
                    height: 30, 
                    marginRight: 10,
                    objectFit: 'contain'
                  }}
                />
              )}
              <span>{category.name}</span>
            </div>
            <span style={{ color: '#999' }}>{category.product_count}</span>
          </List.Item>
        )}
      />
    </Card>
  );
};

export default CategoryFilter; 