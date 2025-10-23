# Hệ thống Chấm Công Web

Hệ thống chấm công web cho nhân viên văn phòng và kỹ thuật với tính năng GPS, camera và quản lý tập trung.

## 🚀 Tính năng chính

- **Check-in/Check-out**: Chấm công với GPS và ảnh selfie
- **Quản lý công trình**: Hỗ trợ nhiều dự án với bán kính cho phép
- **Phân quyền**: 3 cấp độ (Employee, Manager, Admin)
- **Dashboard**: Thống kê và báo cáo real-time
- **Responsive**: Tương thích mobile và desktop
- **PWA Ready**: Có thể cài đặt như app

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** + **Express.js**
- **MongoDB** với Mongoose
- **JWT** Authentication
- **Cloudinary** cho lưu trữ ảnh
- **Bcrypt** cho mã hóa mật khẩu

### Frontend
- **React 18** + **TypeScript**
- **Vite** (Build tool)
- **Material-UI (MUI)** cho UI components
- **React Router** cho routing
- **Axios** cho API calls
- **React Webcam** cho camera

## 📋 Yêu cầu hệ thống

- Node.js >= 16.0.0
- MongoDB >= 4.4
- npm hoặc yarn

## 🚀 Hướng dẫn cài đặt

### 1. Clone repository
```bash
git clone <repository-url>
cd Check_InOut
```

### 2. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env` từ template:
```bash
cp env.example .env
```

Cập nhật các biến môi trường trong `.env`:
```env
# Database
MONGO_URI=mongodb://localhost:27017/attendance_system

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here
JWT_EXPIRE=24h
JWT_REFRESH_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Server
PORT=5000
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Cài đặt Frontend

```bash
cd ../frontend
npm install
```

Tạo file `.env` từ template:
```bash
cp env.example .env
```

Cập nhật các biến môi trường trong `.env`:
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Hệ thống Chấm Công

# Google Maps API (optional)
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# App Configuration
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Hệ thống chấm công web cho nhân viên văn phòng và kỹ thuật
```

## 🏃‍♂️ Chạy ứng dụng

### 1. Khởi động MongoDB
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 2. Chạy Backend
```bash
cd backend
npm run dev
```

Backend sẽ chạy tại: http://localhost:5000

### 3. Chạy Frontend
```bash
cd frontend
npm run dev
```

Frontend sẽ chạy tại: http://localhost:3000

## 👤 Tạo tài khoản Admin đầu tiên

Sau khi chạy backend, bạn cần tạo tài khoản admin đầu tiên. Có thể sử dụng MongoDB Compass hoặc mongo shell:

```javascript
// Kết nối MongoDB và chạy script này
use attendance_system

// Tạo user admin đầu tiên
db.users.insertOne({
  email: "admin@company.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8.8.8.8.8", // password: admin123
  fullName: "Administrator",
  position: "System Admin",
  department: "management",
  role: "admin",
  employeeId: "ADMIN001",
  phoneNumber: "0123456789",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Hoặc sử dụng API (sau khi đã có 1 admin):
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{
    "email": "admin@company.com",
    "password": "admin123",
    "fullName": "Administrator",
    "position": "System Admin",
    "department": "management",
    "role": "admin",
    "employeeId": "ADMIN001",
    "phoneNumber": "0123456789"
  }'
```

## 📱 Sử dụng hệ thống

### 1. Đăng nhập
- Truy cập: http://localhost:3000/login
- Sử dụng tài khoản admin đã tạo

### 2. Tạo dự án (Admin/Manager)
- Vào menu "Công trình" → "Tạo mới"
- Nhập thông tin dự án và vị trí GPS

### 3. Tạo nhân viên (Admin)
- Vào menu "Quản lý nhân viên" → "Thêm nhân viên"
- Phân quyền: Employee, Manager, hoặc Admin

### 4. Chấm công (Nhân viên)
- Vào trang "Check-in/out"
- Chọn dự án → Lấy vị trí GPS → Chụp ảnh → Check-in
- Tương tự cho Check-out

## 🔧 Cấu hình Cloudinary

1. Đăng ký tài khoản tại [Cloudinary](https://cloudinary.com)
2. Lấy thông tin từ Dashboard:
   - Cloud Name
   - API Key
   - API Secret
3. Cập nhật vào file `.env` của backend

## 📊 Cấu trúc Database

### Collections chính:
- **users**: Thông tin nhân viên
- **projects**: Thông tin dự án/công trình
- **attendances**: Lịch sử chấm công

### Indexes được tối ưu:
- Geospatial index cho vị trí GPS
- Compound indexes cho queries phức tạp

## 🚀 Deployment

### Backend (VPS/Cloud)
```bash
# Build và chạy production
cd backend
npm install --production
npm start
```

### Frontend (VPS/Cloud)
```bash
# Build static files
cd frontend
npm run build

# Serve với nginx hoặc serve static files
npm install -g serve
serve -s dist -l 3000
```

### Environment Variables cho Production
- Cập nhật `NODE_ENV=production`
- Sử dụng MongoDB Atlas hoặc VPS MongoDB
- Cấu hình domain và SSL

## 🐛 Troubleshooting

### Lỗi thường gặp:

1. **MongoDB connection failed**
   - Kiểm tra MongoDB đã chạy chưa
   - Kiểm tra MONGO_URI trong .env

2. **Cloudinary upload failed**
   - Kiểm tra thông tin API Cloudinary
   - Kiểm tra kết nối internet

3. **GPS không hoạt động**
   - Cần HTTPS cho production
   - Cho phép quyền location trong browser

4. **Camera không hoạt động**
   - Cần HTTPS cho production
   - Cho phép quyền camera trong browser

## 📝 API Documentation

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký (Admin only)
- `POST /api/auth/refresh` - Refresh token

### Attendance
- `POST /api/attendance/checkin` - Check-in
- `PUT /api/attendance/checkout/:id` - Check-out
- `GET /api/attendance/today-status` - Trạng thái hôm nay
- `GET /api/attendance/my-records` - Lịch sử cá nhân

### Projects
- `GET /api/projects` - Danh sách dự án
- `POST /api/projects` - Tạo dự án (Manager/Admin)
- `GET /api/projects/nearby` - Dự án gần vị trí

### Users
- `GET /api/users` - Danh sách nhân viên (Manager/Admin)
- `POST /api/users` - Tạo nhân viên (Admin)
- `GET /api/users/dashboard/stats` - Thống kê dashboard

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Liên hệ

- Email: support@company.com
- Website: https://company.com

---

**Lưu ý**: Đây là phiên bản demo. Để sử dụng production, cần cấu hình thêm bảo mật, monitoring và backup.
