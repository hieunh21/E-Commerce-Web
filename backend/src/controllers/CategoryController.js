const CategoryModel = require('../models/CategoryModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ImageService = require('../services/ImageService');

// Sửa dụng multer với memory storage thay vì disk storage
const storage = multer.memoryStorage();

// Kiểm tra loại file
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận các file hình ảnh: jpeg, jpg, png, gif, webp'));
  }
};

// Khởi tạo middleware upload
const upload = multer({ 
  storage: storage, 
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
}).single('image');

const CategoryController = {
  // Lấy danh sách tất cả danh mục
  async getAllCategories(req, res) {
    try {
      const categories = await CategoryModel.getAllCategories();
      res.status(200).json({
        status: 'OK',
        data: categories
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Lấy danh sách danh mục kèm số lượng sản phẩm
  async getCategoriesWithProductCount(req, res) {
    try {
      const categories = await CategoryModel.getCategoriesWithProductCount();
      res.status(200).json({
        status: 'OK',
        data: categories
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Lấy thông tin một danh mục theo ID
  async getCategoryById(req, res) {
    try {
      const { id } = req.params;
      const category = await CategoryModel.getCategoryById(id);
      
      if (!category) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy danh mục'
        });
      }
      
      res.status(200).json({
        status: 'OK',
        data: category
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Tạo danh mục mới
  async createCategory(req, res) {
    try {
      upload(req, res, async function (err) {
        if (err instanceof multer.MulterError) {
          return res.status(400).json({
            status: 'ERR',
            message: `Lỗi upload: ${err.message}`
          });
        } else if (err) {
          return res.status(400).json({
            status: 'ERR',
            message: err.message
          });
        }
        
        // Lấy dữ liệu từ form
        const { name, imageUrl, isCloudinaryUrl } = req.body;
        if (!name) {
          return res.status(400).json({
            status: 'ERR',
            message: 'Tên danh mục là bắt buộc'
          });
        }
        
        // Đường dẫn tới ảnh
        let finalImageUrl = null;
        
        // Nếu đã có sẵn URL Cloudinary từ frontend
        if (isCloudinaryUrl === 'true' && imageUrl) {
          finalImageUrl = imageUrl;
        } 
        // Ngược lại, nếu có file ảnh mới, upload lên Cloudinary
        else if (req.file) {
          try {
            // Tạo đường dẫn tạm để lưu file
            const tempFilePath = path.join(__dirname, '../../temp-uploads', `${Date.now()}-${req.file.originalname}`);
            
            // Đảm bảo thư mục tồn tại
            const tempDir = path.dirname(tempFilePath);
            if (!fs.existsSync(tempDir)) {
              fs.mkdirSync(tempDir, { recursive: true });
            }
            
            // Ghi file tạm từ buffer
            fs.writeFileSync(tempFilePath, req.file.buffer);
            
            // Upload lên Cloudinary
            finalImageUrl = await ImageService.uploadToCloudinary(tempFilePath, 'categories');
            
            // Xóa file tạm
            if (fs.existsSync(tempFilePath)) {
              fs.unlinkSync(tempFilePath);
            }
          } catch (uploadError) {
            return res.status(500).json({
              status: 'ERR',
              message: `Lỗi khi tải ảnh lên Cloudinary: ${uploadError.message}`
            });
          }
        }
        
        const category = await CategoryModel.createCategory({
          name: name.trim(),
          image: finalImageUrl
        });
        
        res.status(201).json({
          status: 'OK',
          message: 'Tạo danh mục thành công',
          data: category
        });
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Cập nhật danh mục
  async updateCategory(req, res) {
    try {
      upload(req, res, async function (err) {
        if (err instanceof multer.MulterError) {
          return res.status(400).json({
            status: 'ERR',
            message: `Lỗi upload: ${err.message}`
          });
        } else if (err) {
          return res.status(400).json({
            status: 'ERR',
            message: err.message
          });
        }
        
        const { id } = req.params;
        const { name, keepImage, imageUrl, isCloudinaryUrl } = req.body;
        
        if (!name) {
          return res.status(400).json({
            status: 'ERR',
            message: 'Tên danh mục là bắt buộc'
          });
        }
        
        // Lấy thông tin danh mục hiện có
        const existingCategory = await CategoryModel.getCategoryById(id);
        if (!existingCategory) {
          return res.status(404).json({
            status: 'ERR',
            message: 'Không tìm thấy danh mục'
          });
        }
        
        // Xác định đường dẫn ảnh
        let finalImageUrl = existingCategory.image;
        
        // Nếu đã có sẵn URL Cloudinary từ frontend và không giữ ảnh cũ
        if (isCloudinaryUrl === 'true' && imageUrl && keepImage !== 'true') {
          // Kiểm tra nếu URL khác với URL hiện tại, xóa ảnh cũ
          if (finalImageUrl && finalImageUrl !== imageUrl && finalImageUrl.includes('cloudinary.com')) {
            try {
              await ImageService.deleteImageFromCloudinary(finalImageUrl);
            } catch (deleteError) {
              // Lỗi khi xóa ảnh từ Cloudinary
            }
          }
          
          // Cập nhật URL mới
          finalImageUrl = imageUrl;
        }
        // Nếu có file mới và không giữ ảnh cũ
        else if (req.file && keepImage !== 'true') {
          try {
            // Tạo đường dẫn tạm để lưu file
            const tempFilePath = path.join(__dirname, '../../temp-uploads', `${Date.now()}-${req.file.originalname}`);
            
            // Đảm bảo thư mục tồn tại
            const tempDir = path.dirname(tempFilePath);
            if (!fs.existsSync(tempDir)) {
              fs.mkdirSync(tempDir, { recursive: true });
            }
            
            // Ghi file tạm từ buffer
            fs.writeFileSync(tempFilePath, req.file.buffer);
            
            // Upload lên Cloudinary
            finalImageUrl = await ImageService.uploadToCloudinary(tempFilePath, 'categories');
            
            // Xóa file tạm
            if (fs.existsSync(tempFilePath)) {
              fs.unlinkSync(tempFilePath);
            }
            
            // Xóa ảnh cũ từ Cloudinary (nếu có)
            if (existingCategory.image && existingCategory.image.includes('cloudinary.com')) {
              await ImageService.deleteImageFromCloudinary(existingCategory.image);
            }
          } catch (uploadError) {
            return res.status(500).json({
              status: 'ERR',
              message: `Lỗi khi tải ảnh lên Cloudinary: ${uploadError.message}`
            });
          }
        } 
        // Nếu không có file mới nhưng không giữ ảnh cũ
        else if (keepImage !== 'true' && !imageUrl) {
          // Xóa ảnh cũ từ Cloudinary (nếu có)
          if (existingCategory.image && existingCategory.image.includes('cloudinary.com')) {
            try {
              await ImageService.deleteImageFromCloudinary(existingCategory.image);
            } catch (deleteError) {
              // Lỗi khi xóa ảnh từ Cloudinary
            }
          }
          finalImageUrl = null;
        }
        
        const updatedCategory = await CategoryModel.updateCategory(id, {
          name: name.trim(),
          image: finalImageUrl
        });
        
        res.status(200).json({
          status: 'OK',
          message: 'Cập nhật danh mục thành công',
          data: updatedCategory
        });
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },

  // Xóa danh mục
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;
      
      // Lấy thông tin danh mục để xóa ảnh (nếu có)
      const category = await CategoryModel.getCategoryById(id);
      if (!category) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy danh mục'
        });
      }
      
      const result = await CategoryModel.deleteCategory(id);
      
      // Xóa ảnh từ Cloudinary sau khi xóa danh mục
      if (result && category.image && category.image.includes('cloudinary.com')) {
        try {
          await ImageService.deleteImageFromCloudinary(category.image);
        } catch (deleteError) {
          // Lỗi khi xóa ảnh từ Cloudinary
        }
      }
      
      res.status(200).json({
        status: 'OK',
        message: 'Xóa danh mục thành công'
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  }
};

module.exports = CategoryController; 