const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const router = express.Router();
const ImageService = require('../services/ImageService');

// Cấu hình multer để lưu trữ tạm thời file upload
const storage = multer.memoryStorage();

// Kiểm tra loại file
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận file hình ảnh'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // giới hạn 5MB
  }
});

// Route phục vụ ảnh
router.get('/:imageName', (req, res) => {
  const imageName = req.params.imageName;
  const imagePath = path.join(__dirname, '../../public/images', imageName);
  
  // Kiểm tra file tồn tại
  if (fs.existsSync(imagePath)) {
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ status: 'ERR', message: 'Không tìm thấy hình ảnh' });
  }
});

// Route phục vụ ảnh avatar
router.get('/avatars/:imageName', (req, res) => {
  const imageName = req.params.imageName;
  const imagePath = path.join(__dirname, '../../public/images/avatars', imageName);
  
  // Kiểm tra file tồn tại
  if (fs.existsSync(imagePath)) {
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ status: 'ERR', message: 'Không tìm thấy ảnh avatar' });
  }
});

// Route upload ảnh sử dụng Cloudinary
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'ERR', message: 'Không có file được upload' });
    }
    
    // Tạo buffer từ file được tải lên
    const fileBuffer = req.file.buffer;
    
    // Lấy thông tin folder từ request body
    const folder = req.body.folder || 'products'; // Mặc định là 'products' nếu không chỉ định
    
    // Tạo đường dẫn thư mục tạm để lưu file (không cần thiết với Cloudinary)
    const tempFilePath = path.join(__dirname, '../../temp-uploads', `${Date.now()}-${req.file.originalname}`);
    
    // Đảm bảo thư mục tồn tại
    const tempDir = path.dirname(tempFilePath);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // Ghi file tạm
    fs.writeFileSync(tempFilePath, fileBuffer);
    
    try {
      // Tải lên Cloudinary với folder được chỉ định
      const imageUrl = await ImageService.uploadToCloudinary(tempFilePath, folder);
      
      // Xóa file tạm sau khi tải lên
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
      
      res.json({
        status: 'OK',
        data: {
          url: imageUrl,
          filename: path.basename(imageUrl)
        }
      });
    } catch (uploadError) {
      // Xóa file tạm nếu có lỗi
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
      
      throw uploadError;
    }
  } catch (error) {
    res.status(500).json({ status: 'ERR', message: error.message });
  }
});

// Route xóa ảnh từ Cloudinary
router.delete('/:imageName', async (req, res) => {
  try {
    const imageName = req.params.imageName;
    
    // Kiểm tra xem có phải URL Cloudinary không
    if (imageName.includes('cloudinary.com')) {
      const result = await ImageService.deleteImageFromCloudinary(imageName);
      
      if (result) {
        res.json({ status: 'OK', message: 'Xóa ảnh thành công' });
      } else {
        res.status(404).json({ status: 'ERR', message: 'Không thể xóa ảnh hoặc ảnh không tồn tại' });
      }
    } else {
      // Đối với URL cũ (không phải Cloudinary)
      res.json({ status: 'OK', message: 'Hệ thống đã chuyển sang sử dụng Cloudinary, không cần xóa ảnh cũ' });
    }
  } catch (error) {
    res.status(500).json({ status: 'ERR', message: error.message });
  }
});

// Route kiểm tra danh sách ảnh
router.get('/list', (req, res) => {
  try {
    const imagesPath = path.join(__dirname, '../../public/images');
    const avatarsPath = path.join(__dirname, '../../public/images/avatars');
    
    let files = [];
    let avatarFiles = [];
    
    if (fs.existsSync(imagesPath)) {
      files = fs.readdirSync(imagesPath)
        .filter(file => !fs.statSync(path.join(imagesPath, file)).isDirectory())
        .map(file => ({ 
          name: file,
          path: '/api/images/' + file,
          size: fs.statSync(path.join(imagesPath, file)).size,
          fullPath: path.join(imagesPath, file)
        }));
    }
    
    if (fs.existsSync(avatarsPath)) {
      avatarFiles = fs.readdirSync(avatarsPath)
        .map(file => ({
          name: file,
          path: '/api/images/avatars/' + file,
          size: fs.statSync(path.join(avatarsPath, file)).size,
          fullPath: path.join(avatarsPath, file)
        }));
    }
    
    res.json({
      status: 'OK',
      data: {
        imageDir: imagesPath,
        avatarDir: avatarsPath,
        images: files,
        avatars: avatarFiles
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'ERR', message: error.message });
  }
});

// Route xóa ảnh bằng tên file
router.delete('/test/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    
    const imagesPath = path.join(__dirname, '../../public/images');
    const filePath = path.join(imagesPath, filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ status: 'OK', message: 'Đã xóa file thành công' });
    } else {
      res.status(404).json({ status: 'ERR', message: 'Không tìm thấy file' });
    }
  } catch (error) {
    res.status(500).json({ status: 'ERR', message: error.message });
  }
});

// Route xóa ảnh sản phẩm
router.delete('/product-image/:name', async (req, res) => {
  try {
    const imageName = req.params.name;
    
    // Kiểm tra xem có phải URL Cloudinary không
    if (imageName.includes('cloudinary.com')) {
      const result = await ImageService.deleteImageFromCloudinary(imageName);
      
      if (result) {
        res.json({ status: 'OK', message: 'Đã xóa ảnh thành công' });
      } else {
        res.status(404).json({ 
          status: 'ERR', 
          message: 'Không thể xóa ảnh hoặc ảnh không tồn tại',
          imageUrl: imageName
        });
      }
    } else {
      // Đối với URL cũ (không phải Cloudinary)
      res.json({ status: 'OK', message: 'Hệ thống đã chuyển sang sử dụng Cloudinary, không cần xóa ảnh cũ' });
    }
  } catch (error) {
    res.status(500).json({ status: 'ERR', message: error.message });
  }
});

// Export chỉ router
module.exports = router; 