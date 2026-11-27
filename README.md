# Clinic Management System (Hệ Thống Quản Lý Phòng Khám)

Dự án Đồ Án Tốt Nghiệp - Hệ thống quản lý phòng khám đa khoa.

## Cấu trúc dự án
- `backend/`: REST API service xây dựng bằng NestJS, Prisma ORM, PostgreSQL.

## Hướng dẫn cài đặt Backend
1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt thư viện:
   ```bash
   npm install
   ```
3. Cấu hình biến môi trường:
   Sao chép `.env.example` thành `.env` và cập nhật thông tin kết nối cơ sở dữ liệu.
4. Chạy migration Prisma:
   ```bash
   npx prisma migrate dev
   ```
5. Khởi chạy ứng dụng:
   ```bash
   npm run start:dev
   ```
