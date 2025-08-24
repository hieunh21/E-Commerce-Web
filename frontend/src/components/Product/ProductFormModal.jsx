import React, { useState } from 'react';
import axios from 'axios';
import { Form, Input, Spin } from 'antd';
import { message } from 'antd';

const ProductFormModal = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    image: 'https://via.placeholder.com/300x300?text=No+Image'
  });

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      // Hiển thị loading nếu cần
      setIsUploading(true);
      
      // Tạo FormData để upload file
      const formData = new FormData();
      formData.append('image', file);
      
      // Gọi API upload ảnh
      const response = await axios.post('http://localhost:3002/api/images/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Lấy đường dẫn ảnh từ response
      const imagePath = response.data.imagePath;
      
      // Cập nhật state với đường dẫn ảnh thực tế
      setFormData({ ...formData, image: imagePath });
      
      // Hiển thị thông báo thành công nếu cần
      message.success('Upload ảnh thành công!');
    } catch (error) {
      message.error('Upload ảnh thất bại!');
      // Vẫn giữ placeholder nếu upload thất bại
      setFormData({ ...formData, image: 'https://via.placeholder.com/300x300?text=No+Image' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Form.Item label="Hình ảnh" name="image">
      <Input type="file" onChange={handleImageChange} accept="image/*" />
      {isUploading ? (
        <div style={{ marginTop: 16 }}>
          <Spin tip="Đang tải ảnh lên..." />
        </div>
      ) : (
        formData.image && (
          <div style={{ marginTop: 16 }}>
            <img 
              src={formData.image.startsWith('http') ? formData.image : `http://localhost:3002/api/images/${formData.image}`} 
              alt="Preview" 
              style={{ maxWidth: '100%', maxHeight: '200px' }} 
            />
          </div>
        )
      )}
    </Form.Item>
  );
};

export default ProductFormModal; 