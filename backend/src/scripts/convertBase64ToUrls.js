// Script để chuyển đổi hình ảnh base64 trong database sang URL
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

/**
 * Chuyển đổi chuỗi base64 thành file và lưu vào thư mục
 * @param {string} base64String Chuỗi base64 cần chuyển đổi
 * @returns {string} Đường dẫn tới file đã tạo
 */
async function saveBase64AsImage(base64String) {
  // Bỏ qua prefix của base64 (ví dụ: data:image/jpeg;base64,)
  const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '');
  
  // Tạo tên file duy nhất
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const filename = `converted-${uniqueSuffix}.jpg`;
  
  // Đường dẫn lưu file
  const uploadDir = path.join(__dirname, '../../public/images');
  
  // Đảm bảo thư mục tồn tại
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  const filepath = path.join(uploadDir, filename);
  
  // Ghi file
  fs.writeFileSync(filepath, base64Data, 'base64');
  
  // Trả về URL tương đối
  return `/api/images/${filename}`;
}

/**
 * Kiểm tra xem chuỗi có phải là base64 không
 * @param {string} str Chuỗi cần kiểm tra
 * @returns {boolean} Kết quả kiểm tra
 */
function isBase64Image(str) {
  if (!str || typeof str !== 'string') return false;
  
  // Kiểm tra prefix của base64 image
  return str.startsWith('data:image') && str.includes('base64');
}

/**
 * Chuyển đổi tất cả hình ảnh base64 trong bảng products sang URL
 */
async function convertProductImages() {
  try {
    console.log('Bắt đầu chuyển đổi hình ảnh...');
    
    // Lấy tất cả sản phẩm có hình ảnh base64
    const [products] = await db.query(
      'SELECT id, image FROM products WHERE image LIKE "data:image%"'
    );
    
    console.log(`Tìm thấy ${products.length} sản phẩm có hình ảnh base64`);
    
    // Chuyển đổi từng sản phẩm
    for (const product of products) {
      try {
        if (isBase64Image(product.image)) {
          console.log(`Đang chuyển đổi hình ảnh cho sản phẩm ID: ${product.id}`);
          
          // Chuyển base64 thành file và lấy URL
          const imageUrl = await saveBase64AsImage(product.image);
          
          // Cập nhật database với URL mới
          await db.query(
            'UPDATE products SET image = ?, updated_at = NOW() WHERE id = ?',
            [imageUrl, product.id]
          );
          
          console.log(`Đã cập nhật sản phẩm ID: ${product.id} với URL mới: ${imageUrl}`);
        }
      } catch (error) {
        console.error(`Lỗi khi chuyển đổi hình ảnh cho sản phẩm ID: ${product.id}:`, error.message);
      }
    }
    
    console.log('Hoàn thành chuyển đổi hình ảnh');
  } catch (error) {
    console.error('Lỗi khi chuyển đổi hình ảnh:', error);
  } finally {
    // Đóng kết nối database
    process.exit(0);
  }
}

// Chạy script
convertProductImages(); 