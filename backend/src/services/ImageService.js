const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('../config/cloudinary');

const ImageService = {
  /**
   * Tải lên hình ảnh đến Cloudinary
   * @param {string|Buffer} imageData Dữ liệu hình ảnh (đường dẫn file hoặc buffer)
   * @param {string} folder Thư mục lưu trữ trên Cloudinary (ví dụ: 'products', 'avatars')
   * @returns {Promise<string>} Đường dẫn URL của hình ảnh trên Cloudinary
   */
  async uploadToCloudinary(imageData, folder = 'products') {
    try {
      // Tải lên hình ảnh lên Cloudinary
      const result = await cloudinary.uploader.upload(imageData, {
        folder: folder,
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true
      });

      // Trả về URL của hình ảnh
      return result.secure_url;
    } catch (error) {
      throw new Error(`Lỗi khi tải ảnh lên Cloudinary: ${error.message}`);
    }
  },

  /**
   * Chuyển đổi chuỗi base64 thành file hình ảnh và tải lên Cloudinary
   * @param {string} base64String Chuỗi base64 cần chuyển đổi
   * @param {string} folder Thư mục lưu trữ trên Cloudinary (mặc định: 'avatars')
   * @returns {Promise<string>} Đường dẫn URL của hình ảnh
   */
  async convertBase64ToFile(base64String, folder = 'avatars') {
    try {
      // Kiểm tra chuỗi base64 có hợp lệ không
      if (!base64String || !base64String.startsWith('data:image/')) {
        throw new Error('Chuỗi base64 không hợp lệ');
      }

      // Tải trực tiếp base64 lên Cloudinary
      const result = await cloudinary.uploader.upload(base64String, {
        folder: folder,
        resource_type: 'auto'
      });

      return result.secure_url;
    } catch (error) {
      throw new Error(`Lỗi khi chuyển đổi base64 thành ảnh trên Cloudinary: ${error.message}`);
    }
  },

  /**
   * Kiểm tra nếu là chuỗi base64 
   * @param {string} str Chuỗi cần kiểm tra
   * @returns {boolean} true nếu là chuỗi base64 hợp lệ
   */
  isBase64Image(str) {
    return typeof str === 'string' && str.startsWith('data:image/') && str.includes(';base64,');
  },

  /**
   * Trích xuất public_id từ URL Cloudinary
   * @param {string} imageUrl URL Cloudinary cần trích xuất
   * @returns {string|null} Public ID hoặc null nếu không tìm thấy
   */
  extractPublicIdFromUrl(imageUrl) {
    if (!imageUrl || !imageUrl.includes('cloudinary.com')) {
      return null;
    }

    try {
      // URL Cloudinary thường có dạng: 
      // https://res.cloudinary.com/[cloud_name]/image/upload/v[version]/[folder]/[public_id].[extension]
      const urlParts = imageUrl.split('/');
      const filenameParts = urlParts[urlParts.length - 1].split('.');
      
      // Loại bỏ phần mở rộng để lấy public_id
      filenameParts.pop();
      
      // Lấy folder nếu có
      const uploadIndex = urlParts.indexOf('upload');
      let folder = '';
      
      if (uploadIndex !== -1 && uploadIndex + 2 < urlParts.length - 1) {
        // Lấy đường dẫn thư mục sau 'upload/v[version]/'
        folder = urlParts.slice(uploadIndex + 2, urlParts.length - 1).join('/');
        if (folder) {
          folder += '/';
        }
      }
      
      // Kết hợp folder và filename
      return folder + filenameParts.join('.');
    } catch (error) {
      return null;
    }
  },

  /**
   * Xóa ảnh trên Cloudinary
   * @param {string} imageUrl URL ảnh trên Cloudinary cần xóa
   * @returns {Promise<boolean>} true nếu xóa thành công, false nếu thất bại
   */
  async deleteImageFromCloudinary(imageUrl) {
    try {
      if (!imageUrl || !imageUrl.includes('cloudinary.com')) {
        return false;
      }

      const publicId = this.extractPublicIdFromUrl(imageUrl);
      if (!publicId) {
        return false;
      }
      
      // Xóa ảnh từ Cloudinary
      const result = await cloudinary.uploader.destroy(publicId);
      
      if (result.result === 'ok' || result.result === 'not found') {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  },

  /**
   * Xóa file ảnh - Hỗ trợ cho các phiên bản cũ
   * @param {string} imageUrl URL ảnh cần xóa
   * @returns {Promise<boolean>} true nếu xóa thành công, false nếu thất bại
   */
  async deleteImageFile(imageUrl) {
    // Nếu là Cloudinary URL, dùng phương thức mới
    if (imageUrl && imageUrl.includes('cloudinary.com')) {
      return await this.deleteImageFromCloudinary(imageUrl);
    }
    
    // Còn lại là phương thức xóa file cũ (giữ lại cho tương thích)
    try {
      // Không hỗ trợ xóa ảnh cũ, đã chuyển sang dùng Cloudinary
      return false;
    } catch (error) {
      return false;
    }
  },

  /**
   * Xóa ảnh sản phẩm bằng URL ảnh
   * @param {string} imageUrl URL ảnh cần xóa
   * @returns {Promise<boolean>} true nếu xóa thành công, false nếu thất bại
   */
  async deleteProductImage(imageUrl) {
    // Nếu là Cloudinary URL, dùng phương thức mới
    if (imageUrl && imageUrl.includes('cloudinary.com')) {
      return await this.deleteImageFromCloudinary(imageUrl);
    }
    
    // Còn lại là phương thức xóa file cũ (giữ lại cho tương thích)
    try {
      // Không hỗ trợ xóa ảnh cũ, đã chuyển sang dùng Cloudinary
      return false;
    } catch (error) {
      return false;
    }
  },

  /**
   * Trích xuất tên file từ URL ảnh
   * @param {string} imageUrl URL ảnh cần trích xuất
   * @returns {string|null} Tên file hoặc null nếu không tìm thấy
   */
  extractFilenameFromUrl(imageUrl) {
    if (!imageUrl) {
      return null;
    }
    
    // Kiểm tra nếu là URL bên ngoài hoặc placeholder
    if (imageUrl.startsWith('http://') || 
        imageUrl.startsWith('https://') || 
        imageUrl.includes('placeholder.com')) {
      return null;
    }
    
    // Hỗ trợ nhiều định dạng đường dẫn khác nhau
    let filename = null;
    
    // Trích xuất tên file từ URL dạng /api/images/filename.jpg
    if (imageUrl.includes('/api/images/')) {
      filename = imageUrl.split('/api/images/')[1];
    }
    // Trích xuất tên file từ URL dạng /static/images/filename.jpg
    else if (imageUrl.includes('/static/images/')) {
      filename = imageUrl.split('/static/images/')[1];
    }
    // Nếu URL có thể là một đường dẫn tương đối đến file
    else if (imageUrl.includes('/')) {
      filename = imageUrl.split('/').pop();
    }
    // Nếu URL đã là tên file
    else {
      filename = imageUrl;
    }
    
    // Loại bỏ query string nếu có
    if (filename && filename.includes('?')) {
      filename = filename.split('?')[0];
    }
    
    return filename;
  }
};

module.exports = ImageService; 