const ProductModel = require('../models/ProductModel');
const ImageService = require('./ImageService');
const db = require('../config/db');

const ProductService = {
  async getAllProducts(limit = 10, page = 1) {
    try {
      return await ProductModel.getAllProducts(limit, page);
    } catch (error) {
      throw new Error(`Lỗi khi lấy danh sách sản phẩm: ${error.message}`);
    }
  },

  async getProductById(id) {
    try {
      const product = await ProductModel.getProductById(id);
      if (!product) {
        throw new Error('Không tìm thấy sản phẩm');
      }
      return product;
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin sản phẩm: ${error.message}`);
    }
  },

  async getProductsByType(type, limit = 10, page = 1) {
    try {
      return await ProductModel.getAllProducts(limit, page);
    } catch (error) {
      throw new Error(`Lỗi khi lấy sản phẩm theo loại: ${error.message}`);
    }
  },

  async getProductsByCategory(categoryId, limit = 10, page = 1) {
    try {
      // Chuyển đổi categoryId thành số
      const numCategoryId = parseInt(categoryId, 10);
      if (isNaN(numCategoryId)) {
        throw new Error('ID danh mục không hợp lệ');
      }
      
      return await ProductModel.getProductsByCategory(numCategoryId, limit, page);
    } catch (error) {
      throw new Error(`Lỗi khi lấy sản phẩm theo danh mục: ${error.message}`);
    }
  },

  async searchProducts(keyword, limit = 10, page = 1) {
    try {
      return await ProductModel.searchProducts(keyword, limit, page);
    } catch (error) {
      throw new Error(`Lỗi khi tìm kiếm sản phẩm: ${error.message}`);
    }
  },

  async filterProducts(filters, limit = 10, page = 1) {
    try {
      // Đảm bảo filters là một đối tượng
      const sanitizedFilters = { ...filters };
      
      // Kiểm tra giá trị category_id và chuyển đổi sang số
      if (sanitizedFilters.category_id !== undefined && sanitizedFilters.category_id !== null) {
        const numCategoryId = Number(sanitizedFilters.category_id);
        if (!isNaN(numCategoryId)) {
          sanitizedFilters.category_id = numCategoryId;
        } else {
          delete sanitizedFilters.category_id;
        }
      }
      
      // Đảm bảo các đối tượng price và stock tồn tại
      if (!sanitizedFilters.price) {
        sanitizedFilters.price = { min: null, max: null };
      }
      
      if (!sanitizedFilters.stock) {
        sanitizedFilters.stock = { min: null, max: null };
      }
      
      return await ProductModel.filterProducts(sanitizedFilters, limit, page);
    } catch (error) {
      throw new Error(`Lỗi khi lọc sản phẩm: ${error.message}`);
    }
  },

  async createProduct(productData) {
    try {
      if (!productData.name || !productData.price || !productData.category_id) {
        throw new Error('Thiếu thông tin bắt buộc: tên, giá, hoặc danh mục sản phẩm');
      }

      // Đảm bảo dữ liệu số hợp lệ
      productData.price = Number(productData.price);
      productData.countInStock = Number(productData.countInStock || 0);
      productData.rating = Number(productData.rating || 0);
      productData.discount = Number(productData.discount || 0);

      if (isNaN(productData.price) || productData.price <= 0) {
        throw new Error('Giá sản phẩm không hợp lệ');
      }
      
      // Kiểm tra nếu image là base64, thì chuyển đổi sang placeholder
      if (productData.image && productData.image.length > 200 && productData.image.startsWith('data:image')) {
        productData.image = 'https://via.placeholder.com/300x300?text=No+Image';
      }

      return await ProductModel.createProduct(productData);
    } catch (error) {
      throw new Error(`Lỗi khi tạo sản phẩm: ${error.message}`);
    }
  },

  async updateProduct(id, productData) {
    try {
      const existingProduct = await ProductModel.getProductById(id);
      if (!existingProduct) {
        throw new Error('Không tìm thấy sản phẩm');
      }

      // Đảm bảo dữ liệu số hợp lệ
      if (productData.price) {
        productData.price = Number(productData.price);
        if (isNaN(productData.price) || productData.price <= 0) {
          throw new Error('Giá sản phẩm không hợp lệ');
        }
      }

      if (productData.countInStock) {
        productData.countInStock = Number(productData.countInStock);
      }

      if (productData.rating) {
        productData.rating = Number(productData.rating);
      }

      if (productData.discount) {
        productData.discount = Number(productData.discount);
      }
      
      // Kiểm tra nếu image là base64, thì giữ nguyên ảnh cũ hoặc sử dụng placeholder
      if (productData.image && productData.image.length > 200 && productData.image.startsWith('data:image')) {
        productData.image = existingProduct.image || 'https://via.placeholder.com/300x300?text=No+Image';
      }

      // Giữ lại các giá trị cũ nếu không được cập nhật
      const updatedData = {
        name: productData.name || existingProduct.name,
        price: productData.price || existingProduct.price,
        description: productData.description || existingProduct.description,
        image: productData.image || existingProduct.image,
        countInStock: productData.countInStock !== undefined ? productData.countInStock : existingProduct.count_in_stock,
        rating: productData.rating !== undefined ? productData.rating : existingProduct.rating,
        discount: productData.discount !== undefined ? productData.discount : existingProduct.discount,
        category_id: productData.category_id !== undefined ? productData.category_id : existingProduct.category_id
      };

      return await ProductModel.updateProduct(id, updatedData);
    } catch (error) {
      throw new Error(`Lỗi khi cập nhật sản phẩm: ${error.message}`);
    }
  },

  async deleteProduct(id) {
    try {
      // Lấy thông tin sản phẩm trước khi xóa
      const existingProduct = await ProductModel.getProductById(id);
      if (!existingProduct) {
        throw new Error('Không tìm thấy sản phẩm');
      }
      
      // Lưu URL ảnh để xóa sau
      const productImage = existingProduct.image;
      
      // Xóa sản phẩm trong database
      const result = await ProductModel.deleteProduct(id);
      if (!result) {
        throw new Error('Xóa sản phẩm không thành công');
      }
      
      // Xử lý xóa ảnh sản phẩm với nhiều cách khác nhau
      if (productImage) {
        // Sao lưu URL gốc để debug
        const originalImageUrl = productImage;
        
        try {
          //Sử dụng hàm deleteProductImage mới
          let isDeleted = ImageService.deleteProductImage(productImage);
          
          if (!isDeleted && productImage.includes('/')) {
            const fs = require('fs');
            const path = require('path');
            
            // Trích xuất tên file từ URL
            const filename = productImage.split('/').pop();
            
            if (filename) {
              // Xây dựng đường dẫn đến thư mục images
              const imagePath = path.join(__dirname, '../../public/images', filename);
              
              // Kiểm tra file có tồn tại không
              if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
                isDeleted = true;
              }
            }
          }
          if (!isDeleted) {
            const fs = require('fs');
            const path = require('path');
            
            const imagesDir = path.join(__dirname, '../../public/images');
            
            if (fs.existsSync(imagesDir)) {
              const files = fs.readdirSync(imagesDir);
              
              // Trích xuất một phần của tên file để tìm kiếm
              let filenamePart = null;
              if (originalImageUrl.includes('/')) {
                const parts = originalImageUrl.split('/');
                filenamePart = parts[parts.length - 1];
                
                if (filenamePart && filenamePart.includes('-')) {
                  filenamePart = filenamePart.split('-')[0];
                }
              }
              
              if (filenamePart && filenamePart.length > 3) {
                for (const file of files) {
                  if (file.includes(filenamePart)) {
                    const filePath = path.join(imagesDir, file);
                    
                    fs.unlinkSync(filePath);
                    isDeleted = true;
                    break;
                  }
                }
              }
            }
          }
        } catch (imageError) {
        }
      }
      
      return { message: 'Xóa sản phẩm thành công' };
    } catch (error) {
      throw new Error(`Lỗi khi xóa sản phẩm: ${error.message}`);
    }
  },

  async getTopSellingProducts(limit = 5) {
    try {
      return await ProductModel.getTopSellingProducts(limit);
    } catch (error) {
      throw new Error(`Không thể lấy danh sách sản phẩm bán chạy: ${error.message}`);
    }
  }
};

module.exports = ProductService; 