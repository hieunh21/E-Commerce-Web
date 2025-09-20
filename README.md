# E-Commerce Web Application

Ứng dụng web bán hàng đầy đủ tính năng được xây dựng bằng React.js và Node.js.

## Tính năng chính

- **Authentication**: Đăng ký/Đăng nhập với JWT
- **Shopping**: Giỏ hàng, đặt hàng, thanh toán
- **User Management**: Profile, lịch sử đơn hàng
- **Reviews**: Đánh giá và bình luận sản phẩm
- **Admin Panel**: Quản lý sản phẩm, đơn hàng, người dùng
- **Analytics**: Thống kê doanh thu (Admin)

## Tech Stack

**Frontend:** React.js, Redux Toolkit, Ant Design, React Router  
**Backend:** Node.js, Express.js, MySQL, JWT, Cloudinary, Bcrypt

## Cài đặt

### Yêu cầu
- Node.js >= 14.x
- MySQL >= 8.0

### 1. Clone & Install
```bash
git clone <repository-url>
cd <project-folder>

# Backend
cd backend && npm install

# Frontend  
cd ../frontend && npm install
```

### 2. Database Setup
```sql
CREATE DATABASE web_ban_hang CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Environment Variables
Tạo file `backend/.env`:
```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=web_ban_hang
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Run Development
```bash
# Backend (http://localhost:3001)
cd backend && npm start

# Frontend (http://localhost:3000)
cd frontend && npm start
```
**Star dự án nếu thấy hữu ích!**
