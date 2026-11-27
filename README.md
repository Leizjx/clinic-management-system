# Clinic Management System — Hệ Thống Quản Lý Phòng Khám

Dịch vụ Backend RESTful API được xây dựng bằng **NestJS**, **Prisma ORM** và cơ sở dữ liệu **PostgreSQL** phục vụ công tác số hóa và quản lý vận hành phòng khám đa khoa. Hệ thống hỗ trợ quản lý hồ sơ bệnh nhân, danh bạ bác sĩ, thiết lập ca làm việc định kỳ hàng tuần, quy trình xét duyệt đơn nghỉ phép của bác sĩ và thuật toán kiểm tra xung đột khi đặt lịch khám bệnh tự động. Dự án được xây dựng theo kiến trúc Modular Monolith, đảm bảo tính phân tách module rõ ràng, kiểm thực dữ liệu đầu vào nghiêm ngặt và toàn vẹn dữ liệu quan hệ.

---

## Mục Lục

- [1. Tổng Quan Dự Án](#1-tổng-quan-dự-án)
  - [Bài toán thực tế](#bài-toán-thực-tế)
  - [Mục tiêu dự án](#mục-tiêu-dự-án)
  - [Đối tượng sử dụng](#đối-tượng-sử-dụng)
  - [Quy trình nghiệp vụ cốt lõi](#quy-trình-nghiệp-vụ-cốt-lõi)
- [2. Các Tính Năng Chính](#2-các-tính-năng-chính)
- [3. Công Nghệ Sử Dụng](#3-công-nghệ-sử-dụng)
- [4. Kiến Trúc Hệ Thống](#4-kiến-trúc-hệ-thống)
  - [Sơ đồ luồng xử lý](#sơ-đồ-luồng-xử-lý)
  - [Trách nhiệm của từng tầng](#trách-nhiệm-của-từng-tầng)
- [5. Thiết Kế Cơ Sở Dữ Liệu](#5-thiết-kế-cơ-sở-dữ-liệu)
  - [Sơ đồ thực thể - quan hệ (ERD)](#sơ-đồ-thực-thể---quan-hệ-erd)
  - [Chi tiết các bảng dữ liệu](#chi-tiết-các-bảng-dữ-liệu)
- [6. Quy Tắc Nghiệp Vụ & Thuật Toán Xếp Lịch](#6-quy-tắc-nghiệp-vụ--thuật-toán-xếp-lịch)
  - [Quy trình kiểm tra khi đặt lịch khám](#quy-trình-kiểm-tra-khi-đặt-lịch-khám)
  - [Thuật toán kiểm tra giao thoa khoảng thời gian](#thuật-toán-kiểm-tra-giao-thoa-khoảng-thời-gian)
  - [Kiểm tra ca làm việc & Xử lý múi giờ](#kiểm-tra-ca-làm-việc--xử-lý-múi-giờ)
  - [Vòng đời xét duyệt đơn xin nghỉ](#vòng-đời-xét-duyệt-đơn-xin-nghỉ)
- [7. Tài Liệu API](#7-tài-liệu-api)
  - [Truy cập Swagger / OpenAPI](#truy-cập-swagger--openapi)
  - [Module Bệnh nhân (`/patients`)](#module-bệnh-nhân-patients)
  - [Module Bác sĩ (`/doctors`)](#module-bác-sĩ-doctors)
  - [Module Ca làm việc của Bác sĩ (`/doctor-schedules`)](#module-ca-làm-việc-của-bác-sĩ-doctor-schedules)
  - [Module Đơn nghỉ phép của Bác sĩ (`/doctor-time-offs`)](#module-đơn-nghỉ-phép-của-bác-sĩ-doctor-time-offs)
  - [Module Lịch hẹn khám (`/appointments`)](#module-lịch-hẹn-khám-appointments)
- [8. Cấu Trúc Thư Mục Dự Án](#8-cấu-trúc-thư-mục-dự-án)
- [9. Hướng Dẫn Cài Đặt & Khởi Chạy](#9-hướng-dẫn-cài-đặt--khởi-chạy)
  - [Yêu cầu môi trường](#yêu-cầu-môi-trường)
  - [Cài đặt thư viện](#cài-đặt-thư-viện)
  - [Cấu hình biến môi trường](#cấu-hình-biến-môi-trường)
  - [Khởi chạy Prisma Migration](#khởi-chạy-prisma-migration)
  - [Chạy ứng dụng](#chạy-ứng-dụng)
- [10. Kiểm Thử & Đánh Giá](#10-kiểm-thử--đánh-giá)
- [11. Quyết Định Kỹ Thuật & Đánh Đổi](#11-quyết-định-kỹ-thuật--đánh-đổi)
- [12. Các Giới Hạn Hiện Tại Của Hệ Thống](#12-các-giới-hạn-hiện-tại-của-hệ-thống)
- [13. Lộ Trình Phát Triển (Roadmap)](#13-lộ-trình-phát-triển-roadmap)
- [14. Thông Tin Tác Giả & Ngữ Cảnh Dự Án](#14-thông-tin-tác-giả--ngữ-cảnh-dự-án)

---

## 1. Tổng Quan Dự Án

### Bài toán thực tế
Tại các phòng khám đa khoa vừa và nhỏ, việc tiếp nhận và sắp xếp lịch khám bệnh thường được thực hiện thủ công qua sổ sách hoặc các ứng dụng nhắn tin rời rạc. Điều này dễ dẫn đến các sự cố: trùng lịch bác sĩ, xếp lịch vào đúng ngày bác sĩ xin nghỉ phép, thông tin bệnh nhân bị phân tán và thời gian chờ đợi của người bệnh kéo dài. Hệ thống này được xây dựng nhằm giải quyết bài toán tự động hóa xếp lịch khám bệnh chính xác và nhất quán.

### Mục tiêu dự án
- Xây dựng một dịch vụ RESTful API chuẩn mực quản lý toàn bộ các thực thể: Bệnh nhân, Bác sĩ, Ca làm việc hàng tuần, Đơn xin nghỉ phép và Lịch hẹn khám.
- Ngăn chặn triệt để tình trạng trùng ca làm việc, trùng lịch nghỉ phép và trùng giờ khám thông qua các quy tắc nghiệp vụ chặt chẽ ở tầng domain.
- Cung cấp giao diện tài liệu OpenAPI (Swagger) trực quan giúp lập trình viên frontend hoặc các bên tích hợp dễ dàng tra cứu và thử nghiệm API.
- Thiết kế cơ sở dữ liệu quan hệ có chỉ mục (index) tối ưu cho việc truy vấn lịch trình theo thời gian thực.

### Đối tượng sử dụng
- **Quản trị viên (Admin)**: Quản lý danh bạ bác sĩ, giám sát tổng thể lịch trình và phê duyệt/từ chối các đơn xin nghỉ phép.
- **Nhân viên tiếp tân (Receptionist)**: Đăng ký thông tin bệnh nhân mới, tra cứu bác sĩ phù hợp và đặt lịch khám cho bệnh nhân.
- **Bác sĩ (Doctor)**: Đăng ký ca làm việc cố định theo tuần, gửi đơn xin nghỉ phép và theo dõi danh sách bệnh nhân hẹn khám.
- **Bệnh nhân (Patient)** *(Định hướng tương lai)*: Tự tra cứu thông tin và đăng ký lịch khám trực tuyến qua cổng thông tin.

### Quy trình nghiệp vụ cốt lõi
1. **Thiết lập ca trực**: Bác sĩ đăng ký các ca làm việc định kỳ hàng tuần (`dayOfWeek`, `startTime`, `endTime`). Hệ thống tự động từ chối nếu ca trực mới bị trùng giờ với ca trực sẵn có của bác sĩ đó.
2. **Quản lý nghỉ phép**: Bác sĩ nộp đơn xin nghỉ (`startTime`, `endTime`, `reason`). Quản trị viên duyệt đơn (`APPROVED`) hoặc từ chối (`REJECTED`). Bác sĩ cũng có thể chủ động hủy đơn (`CANCELLED`) khi đơn đang chờ duyệt.
3. **Tiếp nhận & Đặt lịch khám**: Khi tạo lịch hẹn, hệ thống kiểm tra lần lượt: sự tồn tại của bệnh nhân & bác sĩ $\to$ thời gian khám hợp lệ trong tương lai $\to$ thời gian khám nằm trọn trong ca làm việc $\to$ bác sĩ không có lịch nghỉ đã duyệt $\to$ bác sĩ chưa có lịch hẹn khác trong khoảng thời gian đó. Chỉ khi thỏa mãn tất cả điều kiện, lịch hẹn mới được tạo thành công.

---

## 2. Các Tính Năng Chính

| Module Nghiệp Vụ | Mô Tả Chi Tiết Tính Năng | Trạng Thái |
|---|---|---|
| **Quản lý Bệnh nhân** | Thêm, xem, cập nhật, xóa thông tin bệnh nhân; kiểm thực số điện thoại chuẩn Việt Nam (`^0\d{9}$`). | **Đã triển khai** |
| **Endpoint thử nghiệm Bệnh nhân** | Các route thử nghiệm `/patients/profile`, `/patients/check`, `/patients/search` (dữ liệu mẫu). | **Đang phát triển** |
| **Quản lý Bác sĩ** | Thêm, xem chi tiết, cập nhật chuyên khoa và thông tin bác sĩ, xóa hồ sơ bác sĩ. | **Đã triển khai** |
| **Ca làm việc của Bác sĩ** | Thiết lập ca làm việc hàng tuần; kiểm tra logic giờ kết thúc sau giờ bắt đầu; chặn ca làm việc bị trùng. | **Đã triển khai** |
| **Đơn xin nghỉ phép** | Nộp đơn xin nghỉ; duyệt (`approve`), từ chối (`reject`), hủy đơn (`cancel`); lọc danh sách theo trạng thái. | **Đã triển khai** |
| **Đặt lịch khám bệnh** | Đặt lịch 30 phút với kiểm tra 7 bước (tồn tại, tương lai, ca trực, lịch nghỉ, xung đột lịch hẹn). | **Đã triển khai** |
| **Tra cứu & Lọc lịch hẹn** | Xem danh sách lịch hẹn kèm thông tin bệnh nhân/bác sĩ, hỗ trợ lọc theo `doctorId`, `patientId`, `status`, `date`. | **Đã triển khai** |
| **Validation DTO toàn cục** | Tự động loại bỏ và trả lỗi 400 nếu request chứa các trường không được định nghĩa trong DTO. | **Đã triển khai** |
| **Tài liệu hóa Swagger** | Giao diện Swagger UI tương tác trực tiếp tại đường dẫn `/api`. | **Đã triển khai** |
| **Xác thực & Phân quyền (RBAC)** | Đăng nhập JWT, bảo vệ route bằng Guards theo vai trò (Admin, Doctor, Receptionist, Patient). | **Dự kiến** |
| **Khóa chống đặt trùng đồng thời** | Khóa giao dịch cơ sở dữ liệu hoặc PostgreSQL Range Exclusion Constraint chống Race Condition. | **Dự kiến** |
| **Giao diện Web Frontend** | Ứng dụng web dành cho nhân viên phòng khám và bệnh nhân (React + TypeScript). | **Dự kiến** |

---

## 3. Công Nghệ Sử Dụng

### Backend Framework & Môi trường thực thi
- **Môi trường chạy**: [Node.js](https://nodejs.org/) (khuyến nghị phiên bản v18.x hoặc v20.x trở lên)
- **Framework chính**: [NestJS](https://nestjs.com/) `v11.0.1` (Kiến trúc Modular Monolith chuẩn Enterprise)
- **Ngôn ngữ**: [TypeScript](https://www.typescriptlang.org/) `v5.7.3`
- **HTTP Server**: [Express](https://expressjs.com/) thông qua `@nestjs/platform-express` `v11.0.1`

### Cơ sở dữ liệu & Tầng truy xuất dữ liệu (ORM)
- **Hệ quản trị CSDL**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma ORM](https://www.prisma.io/) `v6.19.3` (`@prisma/client` và `prisma` CLI)
- **Quản lý Migration**: Prisma Migrate (với 6 bản migration quan hệ đã được áp dụng)

### Kiểm thực dữ liệu & Tài liệu hóa API
- **Thư viện Validation**: `class-validator` `v0.15.1` & `class-transformer` `v0.5.1`
- **Tài liệu OpenAPI**: `@nestjs/swagger` `v11.4.8`

### Công cụ phát triển & Kiểm thử
- **Testing Framework**: [Jest](https://jestjs.io/) `v30.0.0` & `ts-jest` `v29.2.5` *(File cấu hình và scaffold có sẵn; hiện kiểm thử thủ công qua Swagger)*
- **HTTP Assertion**: [Supertest](https://github.com/ladjs/supertest) `v7.0.0`
- **Định dạng & Chuẩn hóa code**: Prettier `v3.4.2` & ESLint `v9.18.0`

---

## 4. Kiến Trúc Hệ Thống

### Sơ đồ luồng xử lý

Hệ thống tuân thủ cấu trúc phân tầng nghiêm ngặt của NestJS. Mỗi yêu cầu HTTP gửi đến server đều trải qua các tầng xử lý tuần tự:

```mermaid
flowchart TD
    Client["Client / Người gọi API\n(Postman, Swagger UI, Trình duyệt)"]
    
    subgraph NestJS_App ["Ứng dụng NestJS Modular"]
        GlobalPipe["Global ValidationPipe\n(class-validator / Loại bỏ thuộc tính lạ)"]
        Controller["Controllers\n(Điều hướng Route, Swagger Metadata, HTTP Status)"]
        Service["Services\n(Xử lý nghiệp vụ, kiểm tra ca trực, thuật toán xung đột)"]
        PrismaSvc["PrismaService\n(Quản lý kết nối Prisma Client)"]
    end

    DB[("Cơ sở dữ liệu PostgreSQL\n(Bảng, Khóa ngoại, Enums, Chỉ mục)")]

    Client -->|Gửi HTTP Request| GlobalPipe
    GlobalPipe -->|DTO đã kiểm thực hợp lệ| Controller
    Controller -->|Gọi phương thức nghiệp vụ| Service
    Service -->|Truy vấn Type-safe| PrismaSvc
    PrismaSvc -->|SQL / Connection Pool| DB
    DB -->|Tập kết quả bản ghi| PrismaSvc
    PrismaSvc -->|Đối tượng Model| Service
    Service -->|Dữ liệu Domain / Ném lỗi nghiệp vụ| Controller
    Controller -->|Trả lời JSON Response / HTTP Code| Client
```

### Trách nhiệm của từng tầng

- **Tầng Điều khiển (Controllers - `*.controller.ts`)**: Tiếp nhận HTTP request, trích xuất route parameters, query string, request body, gắn nhãn tài liệu Swagger và trả về mã HTTP tương ứng.
- **Tầng Kiểm thực (Validation Layer - `*.dto.ts` + `ValidationPipe`)**: Tự động kiểm tra tính hợp lệ của dữ liệu trước khi đi vào nghiệp vụ (ví dụ: định dạng ngày ISO8601, số điện thoại đúng 10 số bắt đầu bằng 0, giờ dạng `HH:mm`). Các trường không khai báo trong DTO sẽ bị từ chối với mã lỗi `400 Bad Request`.
- **Tầng Nghiệp vụ (Services - `*.service.ts`)**: Nơi chứa toàn bộ logic xử lý chính: so khớp ca trực, loại trừ lịch nghỉ phép đã duyệt, tính toán thời gian khám và xử lý chuyển đổi trạng thái đơn từ.
- **Tầng Tương tác dữ liệu (PrismaService & `schema.prisma`)**: Quản lý vòng đời kết nối với PostgreSQL, cung cấp các hàm truy vấn hướng đối tượng type-safe.
- **Tầng Lưu trữ (PostgreSQL Database)**: Lưu trữ dữ liệu bền vững, thực thi ràng buộc toàn vẹn khóa ngoại (Foreign Keys) và tối ưu tốc độ đọc qua các chỉ mục (Indexes).

---

## 5. Thiết Kế Cơ Sở Dữ Liệu

### Sơ đồ thực thể - quan hệ (ERD)

```mermaid
erDiagram
    Patient ||--o{ Appointment : "đặt"
    Doctor ||--o{ Appointment : "khám"
    Doctor ||--o{ DoctorSchedule : "làm việc"
    Doctor ||--o{ DoctorTimeOff : "xin nghỉ"

    Patient {
        Int id PK "Khóa chính tự tăng"
        String name "Tên bệnh nhân"
        String phone "Số điện thoại"
        DateTime createdAt "Thời điểm tạo"
        DateTime updatedAt "Thời điểm cập nhật"
    }

    Doctor {
        Int id PK "Khóa chính tự tăng"
        String name "Tên bác sĩ"
        String specialty "Chuyên khoa"
        DateTime createdAt "Thời điểm tạo"
    }

    Appointment {
        Int id PK "Khóa chính tự tăng"
        Int patientId FK "Khóa ngoại tham chiếu Patient"
        Int doctorId FK "Khóa ngoại tham chiếu Doctor"
        DateTime appointmentDate "Thời gian bắt đầu khám"
        Int durationMinutes "Thời lượng khám (mặc định 30p)"
        String status "Trạng thái (mặc định PENDING)"
    }

    DoctorSchedule {
        Int id PK "Khóa chính tự tăng"
        Int doctorId FK "Khóa ngoại tham chiếu Doctor"
        Int dayOfWeek "Thứ trong tuần (0: Chủ nhật, 1-6: T2-T7)"
        String startTime "Giờ bắt đầu ca (HH:mm)"
        String endTime "Giờ kết thúc ca (HH:mm)"
    }

    DoctorTimeOff {
        Int id PK "Khóa chính tự tăng"
        Int doctorId FK "Khóa ngoại tham chiếu Doctor"
        DateTime startTime "Thời gian bắt đầu nghỉ"
        DateTime endTime "Thời gian kết thúc nghỉ"
        String reason "Lý do xin nghỉ"
        TimeOffStatus status "Trạng thái đơn (Enum)"
        DateTime createdAt "Thời điểm tạo"
        DateTime updatedAt "Thời điểm cập nhật"
    }
```

### Chi tiết các bảng dữ liệu

#### 1. Bảng `Patient` (Bệnh nhân)
- Lưu thông tin liên hệ của bệnh nhân.
- Các trường: `id` (Khóa chính), `name` (Họ tên), `phone` (Số điện thoại), `createdAt`, `updatedAt`.
- Quan hệ: Một bệnh nhân có thể có nhiều lịch hẹn (`appointments`).

#### 2. Bảng `Doctor` (Bác sĩ)
- Lưu trữ danh bạ bác sĩ và chuyên khoa khám bệnh.
- Các trường: `id` (Khóa chính), `name` (Tên bác sĩ), `specialty` (Chuyên khoa: Tim mạch, Nhi khoa,...), `createdAt`.
- Quan hệ: Một bác sĩ có nhiều ca làm việc (`schedules`), nhiều đơn xin nghỉ (`timeOffRequests`) và nhiều lịch hẹn khám (`appointments`).

#### 3. Bảng `Appointment` (Lịch hẹn khám)
- Lưu trữ các ca khám bệnh được lên lịch.
- Các trường:
  - `id`: Khóa chính tự tăng.
  - `patientId`: Khóa ngoại trỏ đến `Patient.id`.
  - `doctorId`: Khóa ngoại trỏ đến `Doctor.id`.
  - `appointmentDate`: Thời điểm bắt đầu khám (kiểu DateTime UTC).
  - `durationMinutes`: Thời lượng khám bệnh tính theo phút (mặc định `30`).
  - `status`: Trạng thái lịch hẹn (mặc định `"PENDING"`).

#### 4. Bảng `DoctorSchedule` (Ca làm việc định kỳ của Bác sĩ)
- Lưu lịch làm việc hàng tuần cố định của bác sĩ.
- Các trường:
  - `id`: Khóa chính.
  - `doctorId`: Khóa ngoại trỏ đến `Doctor.id`.
  - `dayOfWeek`: Thứ trong tuần (Số nguyên: `0` là Chủ Nhật, `1` là Thứ Hai, ..., `6` là Thứ Bảy).
  - `startTime`: Giờ bắt đầu ca định dạng `HH:mm` (ví dụ: `"08:00"`).
  - `endTime`: Giờ kết thúc ca định dạng `HH:mm` (ví dụ: `"12:00"`).
- Chỉ mục: `@@index([doctorId, dayOfWeek])` nhằm tối ưu tốc độ tra cứu ca trực của bác sĩ theo ngày trong tuần.

#### 5. Bảng `DoctorTimeOff` (Đơn xin nghỉ phép của Bác sĩ)
- Quản lý các khoảng thời gian nghỉ phép của bác sĩ.
- Các trường:
  - `id`: Khóa chính.
  - `doctorId`: Khóa ngoại trỏ đến `Doctor.id`.
  - `startTime`: Thời điểm bắt đầu nghỉ (DateTime).
  - `endTime`: Thời điểm kết thúc nghỉ (DateTime).
  - `reason`: Lý do xin nghỉ.
  - `status`: Enum `TimeOffStatus` gồm 4 giá trị: `PENDING` (Chờ duyệt), `APPROVED` (Đã duyệt), `REJECTED` (Bị từ chối), `CANCELLED` (Đã hủy). Mặc định là `PENDING`.
  - `createdAt`, `updatedAt`: Dấu thời gian.
- Chỉ mục: `@@index([doctorId, startTime])` giúp tăng tốc độ kiểm tra giao thoa giữa lịch hẹn và thời gian nghỉ đã duyệt.

---

## 6. Quy Tắc Nghiệp Vụ & Thuật Toán Xếp Lịch

### Quy trình kiểm tra khi đặt lịch khám

Khi client gọi API `POST /appointments`, hàm `AppointmentsService.create` thực hiện kiểm tra nghiêm ngặt qua 7 bước:

```text
[Yêu cầu đặt lịch khám từ Client]
              │
              ▼
Bước 1: Bệnh nhân có tồn tại? ───────► (Không) ──► Báo lỗi 404 ("Không tìm thấy bệnh nhân")
              │ (Có)
              ▼
Bước 2: Bác sĩ có tồn tại? ──────────► (Không) ──► Báo lỗi 404 ("Không tìm thấy bác sĩ")
              │ (Có)
              ▼
Bước 3: Thời gian hợp lệ & tương lai? ► (Không) ──► Báo lỗi 400 ("Không thể đặt lịch khám trong quá khứ")
              │ (Có)
              ▼
Bước 4: Nằm trong ca làm việc? ──────► (Không) ──► Báo lỗi 400 ("Thời gian khám nằm ngoài ca làm việc của bác sĩ")
   (Tính theo thứ & số phút trong ngày)
              │ (Có)
              ▼
Bước 5: Bác sĩ có lịch nghỉ đã duyệt? ► (Có) ────► Báo lỗi 409 ("Bác sĩ đã được duyệt nghỉ trong thời gian này")
              │ (Không)
              ▼
Bước 6: Bác sĩ đã có lịch hẹn khác? ──► (Có) ────► Báo lỗi 409 ("Bác sĩ đã có lịch khám trong thời gian này")
              │ (Không)
              ▼
Bước 7: Lưu lịch hẹn vào CSDL ────────► Thành công 201 Created (Thời lượng: 30 phút, Trạng thái: PENDING)
```

### Thuật toán kiểm tra giao thoa khoảng thời gian

Nguyên lý toán học để xác định hai khoảng thời gian $[A_{\text{start}}, A_{\text{end}}]$ và $[B_{\text{start}}, B_{\text{end}}]$ có bị giao nhau (xung đột) hay không:

$$\text{Xung đột} \iff A_{\text{start}} < B_{\text{end}} \land A_{\text{end}} > B_{\text{start}}$$

Nguyên lý này được áp dụng nhất quán trên 4 trường hợp nghiệp vụ trong mã nguồn:

1. **Tránh trùng ca làm việc của cùng một bác sĩ trong ngày (`DoctorSchedulesService`)**:
   ```typescript
   where: {
     doctorId: dto.doctorId,
     dayOfWeek: dto.dayOfWeek,
     startTime: { lt: dto.endTime },
     endTime: { gt: dto.startTime },
   }
   ```
2. **Tránh nộp đơn nghỉ phép bị trùng với đơn đang chờ hoặc đã duyệt (`DoctorTimeOffsService`)**:
   ```typescript
   where: {
     doctorId: dto.doctorId,
     status: { in: ['PENDING', 'APPROVED'] },
     startTime: { lt: end },
     endTime: { gt: start },
   }
   ```
3. **Loại trừ thời gian bác sĩ đã được duyệt nghỉ (`AppointmentsService`)**:
   ```typescript
   where: {
     doctorId: dto.doctorId,
     status: 'APPROVED',
     startTime: { lt: appointmentEnd },
     endTime: { gt: appointmentStart },
   }
   ```
4. **Loại trừ lịch khám khác chưa bị hủy của bác sĩ (`AppointmentsService`)**:
   ```typescript
   where: {
     doctorId: dto.doctorId,
     status: { not: 'CANCELLED' },
     appointmentDate: {
       lt: appointmentEnd,
       gt: new Date(appointmentStart.getTime() - 30 * 60 * 1000),
     },
   }
   ```

### Kiểm tra ca làm việc & Xử lý múi giờ
- Mỗi ca khám bệnh mặc định có thời lượng cố định là **30 phút** (`start` đến `end = start + 30 phút`).
- Múi giờ đặt lịch được chuyển đổi sang giờ Việt Nam (`UTC+7`) để tính toán chính xác thứ trong tuần (`getUTCDay()`).
- Giờ và phút của cuộc hẹn được quy đổi thành **tổng số phút tính từ 00:00 đầu ngày**:
  $$\text{startMinutes} = \text{hours} \times 60 + \text{minutes}, \quad \text{endMinutes} = \text{startMinutes} + 30$$
- Cuộc hẹn chỉ hợp lệ khi tìm thấy ít nhất một ca trực của bác sĩ mà trong đó:
  $$\text{startMinutes} \ge \text{shiftStartMinutes} \quad \text{và} \quad \text{endMinutes} \le \text{shiftEndMinutes}$$

### Vòng đời xét duyệt đơn xin nghỉ

Quy trình xét duyệt đơn nghỉ phép của bác sĩ tuân thủ sơ đồ chuyển trạng thái nghiêm ngặt:

```mermaid
stateDiagram-v2
    [*] --> PENDING: POST /doctor-time-offs (Tạo đơn mới)
    PENDING --> APPROVED: PATCH /:id/approve (Quản trị viên duyệt)
    PENDING --> REJECTED: PATCH /:id/reject (Quản trị viên từ chối)
    PENDING --> CANCELLED: PATCH /:id/cancel (Bác sĩ hủy đơn)
    APPROVED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```

- Chỉ những đơn đang ở trạng thái `PENDING` mới được phép chuyển sang `APPROVED`, `REJECTED` hoặc `CANCELLED`.
- Nếu đơn đã được xử lý từ trước mà client tiếp tục gọi API duyệt/hủy, hệ thống sẽ trả về lỗi `409 ConflictException` (`"Đơn này đã được xử lý"` hoặc `"Chỉ được hủy đơn đang chờ duyệt"`).

---

## 7. Tài Liệu API

### Truy cập Swagger / OpenAPI
Khi ứng dụng đang chạy ở môi trường cục bộ, tài liệu giao diện tương tác Swagger UI có thể truy cập tại:
```text
http://localhost:3000/api
```

---

### Module Bệnh nhân (`/patients`)

| Phương thức | Đường dẫn | Mô tả chức năng | Tham số / Body | Trạng thái |
|---|---|---|---|---|
| `GET` | `/patients` | Lấy danh sách toàn bộ bệnh nhân | Không | **Đã triển khai** |
| `GET` | `/patients/:id` | Lấy thông tin chi tiết một bệnh nhân | Param: `id` (Số nguyên) | **Đã triển khai** |
| `POST` | `/patients` | Tạo hồ sơ bệnh nhân mới | Body: `CreatePatientDto` | **Đã triển khai** |
| `PATCH` | `/patients/:id` | Cập nhật họ tên bệnh nhân | Param: `id`, Body: `UpdatePatientDto` | **Đã triển khai** |
| `DELETE` | `/patients/:id` | Xóa hồ sơ bệnh nhân | Param: `id` (Số nguyên) | **Đã triển khai** |
| `GET` | `/patients/profile` | API thử nghiệm xem profile | Không (Trả về JSON thông báo) | **Đang phát triển** |
| `GET` | `/patients/check` | API thử nghiệm kiểm tra tồn tại sđt | Không (Kiểm tra sđt cố định) | **Đang phát triển** |
| `GET` | `/patients/search` | API thử nghiệm tìm kiếm bệnh nhân | Query: `name` (String), `page` (Number) | **Đang phát triển** |

#### Ví dụ Body tạo bệnh nhân (`POST /patients`):
```json
{
  "name": "Nguyễn Văn A",
  "phone": "0912345678"
}
```

---

### Module Bác sĩ (`/doctors`)

| Phương thức | Đường dẫn | Mô tả chức năng | Tham số / Body | Trạng thái |
|---|---|---|---|---|
| `GET` | `/doctors` | Lấy danh sách toàn bộ bác sĩ | Không | **Đã triển khai** |
| `GET` | `/doctors/:id` | Lấy chi tiết thông tin bác sĩ | Param: `id` (Số nguyên) | **Đã triển khai** |
| `POST` | `/doctors` | Thêm hồ sơ bác sĩ mới | Body: `CreateDoctorDto` | **Đã triển khai** |
| `PATCH` | `/doctors/:id` | Cập nhật tên hoặc chuyên khoa bác sĩ | Param: `id`, Body: `UpdateDoctorDto` | **Đã triển khai** |
| `DELETE` | `/doctors/:id` | Xóa hồ sơ bác sĩ khỏi hệ thống | Param: `id` (Số nguyên) | **Đã triển khai** |

#### Ví dụ Body tạo bác sĩ (`POST /doctors`):
```json
{
  "name": "Bác sĩ Lê Văn B",
  "specialty": "Chuyên khoa Tim Mạch"
}
```

---

### Module Ca làm việc của Bác sĩ (`/doctor-schedules`)

| Phương thức | Đường dẫn | Mô tả chức năng | Tham số / Body | Trạng thái |
|---|---|---|---|---|
| `POST` | `/doctor-schedules` | Thiết lập ca làm việc hàng tuần | Body: `CreateDoctorScheduleDto` | **Đã triển khai** |
| `GET` | `/doctor-schedules` | Lấy danh sách toàn bộ ca làm việc | Không (Kèm thông tin bác sĩ) | **Đã triển khai** |
| `GET` | `/doctor-schedules/doctor/:doctorId` | Lấy các ca làm việc của một bác sĩ | Param: `doctorId` (Số nguyên) | **Đã triển khai** |

#### Ví dụ Body tạo ca làm việc (`POST /doctor-schedules`):
```json
{
  "doctorId": 1,
  "dayOfWeek": 1,
  "startTime": "08:00",
  "endTime": "12:00"
}
```
*Ghi chú: `dayOfWeek` quy ước từ `0` (Chủ Nhật) đến `6` (Thứ Bảy). `startTime` và `endTime` theo chuẩn `HH:mm`.*

---

### Module Đơn nghỉ phép của Bác sĩ (`/doctor-time-offs`)

| Phương thức | Đường dẫn | Mô tả chức năng | Tham số / Body | Trạng thái |
|---|---|---|---|---|
| `POST` | `/doctor-time-offs` | Nộp đơn xin nghỉ phép mới | Body: `CreateDoctorTimeOffDto` | **Đã triển khai** |
| `PATCH` | `/doctor-time-offs/:id/approve` | Phê duyệt đơn xin nghỉ phép | Param: `id` (Số nguyên) | **Đã triển khai** |
| `PATCH` | `/doctor-time-offs/:id/reject` | Từ chối đơn xin nghỉ phép | Param: `id` (Số nguyên) | **Đã triển khai** |
| `PATCH` | `/doctor-time-offs/:id/cancel` | Bác sĩ tự hủy đơn nghỉ đang chờ duyệt | Param: `id` (Số nguyên) | **Đã triển khai** |
| `GET` | `/doctor-time-offs` | Lấy danh sách đơn nghỉ (có lọc status) | Query: `status` (`PENDING`, `APPROVED`,...) | **Đã triển khai** |

#### Ví dụ Body nộp đơn xin nghỉ (`POST /doctor-time-offs`):
```json
{
  "doctorId": 1,
  "startTime": "2026-12-05T08:00:00+07:00",
  "endTime": "2026-12-05T17:00:00+07:00",
  "reason": "Nghỉ phép việc gia đình"
}
```

---

### Module Lịch hẹn khám (`/appointments`)

| Phương thức | Đường dẫn | Mô tả chức năng | Tham số / Body | Trạng thái |
|---|---|---|---|---|
| `POST` | `/appointments` | Đặt lịch khám bệnh 30 phút | Body: `CreateAppointmentDto` | **Đã triển khai** |
| `GET` | `/appointments` | Danh sách lịch hẹn (kèm bệnh nhân, bác sĩ) | Query: `doctorId`, `patientId`, `status`, `date` | **Đã triển khai** |

#### Ví dụ Body đặt lịch khám (`POST /appointments`):
```json
{
  "patientId": 1,
  "doctorId": 1,
  "appointmentDate": "2026-12-01T08:30:00+07:00"
}
```

#### Các bộ lọc Query Parameters hỗ trợ cho `GET /appointments`:
- `doctorId` *(Tùy chọn, số nguyên)*: Lọc theo mã bác sĩ phụ trách.
- `patientId` *(Tùy chọn, số nguyên)*: Lọc theo mã bệnh nhân.
- `status` *(Tùy chọn, chuỗi)*: Lọc theo trạng thái lịch khám (ví dụ: `PENDING`).
- `date` *(Tùy chọn, định dạng `YYYY-MM-DD`)*: Lọc tất cả lịch khám rơi vào ngày đó (tính từ `00:00:00` đến `23:59:59` giờ Việt Nam UTC+7).

---

## 8. Cấu Trúc Thư Mục Dự Án

```text
clinic-management-system/
├── backend/
│   ├── prisma/
│   │   ├── migrations/               # Lịch sử các bản migration cơ sở dữ liệu
│   │   │   ├── 20261124091811_init_patient/
│   │   │   ├── 20261126044118_add_doctor_appointment/
│   │   │   ├── 20261127041248_add_doctor_time_off/
│   │   │   ├── 20261127041907_add_doctor_schedule/
│   │   │   ├── 20261127054552_add_cancelled_time_off_status/
│   │   │   └── 20261127055954_add_appointment_duration/
│   │   ├── schema.prisma             # Định nghĩa schema CSDL, models và quan hệ
│   │   └── migration_lock.toml
│   ├── src/
│   │   ├── appointments/             # Module nghiệp vụ đặt và tra cứu lịch hẹn
│   │   │   ├── dto/                  # DTO nhận payload tạo và cập nhật lịch hẹn
│   │   │   ├── appointments.controller.ts
│   │   │   ├── appointments.service.ts
│   │   │   └── appointments.module.ts
│   │   ├── doctor-schedules/         # Module ca làm việc hàng tuần của bác sĩ
│   │   │   ├── dto/
│   │   │   ├── doctor-schedules.controller.ts
│   │   │   ├── doctor-schedules.service.ts
│   │   │   └── doctor-schedules.module.ts
│   │   ├── doctor-time-offs/         # Module gửi và xét duyệt đơn xin nghỉ phép
│   │   │   ├── dto/
│   │   │   ├── doctor-time-offs.controller.ts
│   │   │   ├── doctor-time-offs.service.ts
│   │   │   └── doctor-time-offs.module.ts
│   │   ├── doctors/                  # Module quản lý hồ sơ bác sĩ
│   │   │   ├── dto/
│   │   │   ├── doctors.controller.ts
│   │   │   ├── doctors.service.ts
│   │   │   └── doctors.module.ts
│   │   ├── patients/                 # Module quản lý hồ sơ bệnh nhân
│   │   │   ├── dto/
│   │   │   ├── patients.controller.ts
│   │   │   ├── patients.service.ts
│   │   │   └── patients.module.ts
│   │   ├── prisma/
│   │   │   └── schema.service.ts     # Provider toàn cục khởi tạo PrismaClient
│   │   ├── app.module.ts             # Root Module tổng hợp toàn bộ các module con
│   │   └── main.ts                   # Điểm khởi chạy, cấu hình ValidationPipe & Swagger
│   ├── test/                         # Thư mục kiểm thử e2e
│   ├── nest-cli.json
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example                  # Mẫu cấu hình biến môi trường
├── .gitignore
└── README.md
```

---

## 9. Hướng Dẫn Cài Đặt & Khởi Chạy

Dưới đây là các bước để cài đặt và chạy ứng dụng backend trên môi trường phát triển cục bộ (Local).

### Yêu cầu môi trường
- [Node.js](https://nodejs.org/) (Khuyến nghị phiên bản `v18.x` hoặc `v20.x`)
- [npm](https://www.npmjs.com/) (Đi kèm cùng Node.js)
- [PostgreSQL](https://www.postgresql.org/) (Phiên bản `v14` trở lên, chạy trực tiếp trên máy hoặc qua Docker)

### Cài đặt thư viện

1. **Di chuyển vào thư mục backend**:
   ```bash
   cd backend
   ```

2. **Cài đặt các gói phụ thuộc (Dependencies)**:
   ```bash
   npm install
   ```

### Cấu hình biến môi trường

Tạo file `.env` trong thư mục `backend/` bằng cách sao chép từ file mẫu `.env.example`:

```bash
cp .env.example .env
```

Mở file `backend/.env` và điền chuỗi kết nối PostgreSQL thực tế của bạn:

```env
# Chuỗi kết nối PostgreSQL
# Định dạng: postgresql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>?schema=public
DATABASE_URL="postgresql://postgres:mat_khau_cua_ban@localhost:5432/clinic_management?schema=public"

# Cổng khởi chạy máy chủ (Mặc định là 3000 nếu để trống)
PORT=3000
```

> **Lưu ý bảo mật**: Không bao giờ commit file `.env` hoặc để lộ mật khẩu cơ sở dữ liệu lên Git. File `.env` đã được cấu hình loại trừ trong `.gitignore`.

### Khởi chạy Prisma Migration

Áp dụng toàn bộ các bản migration đã có vào cơ sở dữ liệu PostgreSQL của bạn:

```bash
npx prisma migrate dev
```

Sinh lại các kiểu dữ liệu Type-safe cho Prisma Client:

```bash
npx prisma generate
```

### Chạy ứng dụng

Khởi động máy chủ NestJS ở chế độ phát triển (tự động reload khi sửa code):

```bash
npm run start:dev
```

Máy chủ sẽ lắng nghe tại địa chỉ: `http://localhost:3000`.

### Truy cập Swagger UI

Sau khi server chạy, mở trình duyệt và truy cập:
```text
http://localhost:3000/api
```
Tại đây bạn có thể trực tiếp gửi request thử nghiệm tới tất cả các API đã triển khai.

---

## 10. Kiểm Thử & Đánh Giá

### Thực trạng kiểm thử hiện tại
- **Kiểm thử thủ công (Manual Testing)**: Tất cả các luồng nghiệp vụ hiện tại (tạo bệnh nhân, thêm bác sĩ, gán ca trực, gửi và duyệt đơn nghỉ, kiểm tra xung đột đặt lịch) đều đã được kiểm thử thủ công và xác thực tính chính xác qua Swagger UI và các HTTP requests.
- **Kiểm thử tự động (Automated Testing)**: Các file kiểm thử đơn vị (`*.spec.ts`) và kiểm thử tích hợp (`test/app.e2e-spec.ts`) hiện đang ở dạng khung mặc định do Nest CLI tạo ra và chưa cấu hình mock `PrismaService`. Bộ test case tự động sẽ được bổ sung trong giai đoạn tiếp theo.

### Các lệnh chạy kiểm thử có sẵn trong dự án:
```bash
# Chạy bộ kiểm thử đơn vị (Unit tests)
npm run test

# Chạy kiểm thử End-to-End
npm run test:e2e

# Xuất báo cáo độ phủ mã nguồn (Coverage)
npm run test:cov
```

---

## 11. Quyết Định Kỹ Thuật & Đánh Đổi

### 1. Lựa chọn kiến trúc Modular Monolith
- **Quyết định**: Xây dựng toàn bộ hệ thống trong một ứng dụng duy nhất, chia tách thành các Feature Modules độc lập (`PatientsModule`, `DoctorsModule`, `AppointmentsModule`, v.v.).
- **Lý do**: Phù hợp hoàn hảo với quy mô phòng khám vừa và nhỏ, loại bỏ sự phức tạp không cần thiết của Microservices (như độ trễ mạng giữa các service, phân tán giao dịch CSDL, quản lý cụm server phức tạp).
- **Đánh đổi**: Cần kỷ luật nghiêm ngặt trong việc phân định ranh giới giữa các module trong code để tránh phụ thuộc chéo.

### 2. Sử dụng Prisma ORM và SQL Migrations
- **Quyết định**: Sử dụng Prisma ORM và lưu vết toàn bộ các thay đổi cơ sở dữ liệu trong thư mục `prisma/migrations/`.
- **Lý do**: Mang lại sự an toàn kiểu dữ liệu (End-to-End Type Safety) từ CSDL đến tầng ứng dụng TypeScript, hỗ trợ autocomplete khi viết code và kiểm soát lịch sử cấu trúc dữ liệu minh bạch.
- **Đánh đổi**: Khi cần thực hiện các câu truy vấn phức tạp hoặc kỹ thuật khóa dòng chuyên sâu, lập trình viên cần viết câu lệnh SQL thô (`$queryRaw`).

### 3. Kiểm tra xung đột lịch tại tầng Ứng dụng (Application-Level Validation)
- **Quyết định**: Thực hiện các phép kiểm tra ca trực, kiểm tra ngày nghỉ và kiểm tra trùng giờ ngay trong `AppointmentsService` bằng các câu lệnh `findFirst` trước khi gọi `create`.
- **Lý do**: Giúp hệ thống trả về thông báo lỗi rõ ràng, chi tiết và thân thiện cho từng tình huống (ví dụ: phân biệt rõ "ngoài ca làm việc", "bác sĩ xin nghỉ phép" hay "đã có bệnh nhân khác đặt trước").
- **Đánh đổi & Hướng cải tiến**: Khi có nhiều request đặt lịch cùng lúc vào đúng một slot của một bác sĩ, hai request có thể cùng vượt qua bước kiểm tra trước khi một trong hai kịp lưu (hiện tượng Race Condition). Trong tương lai sẽ bổ sung khóa giao dịch CSDL hoặc PostgreSQL Range Constraints.

### 4. Chuẩn hóa thời lượng khám bệnh 30 phút
- **Quyết định**: Cố định mỗi ca khám bệnh tiêu chuẩn là 30 phút (`durationMinutes: 30`).
- **Lý do**: Tối ưu hóa việc phân chia các slot khám bệnh trong ca trực của bác sĩ, đơn giản hóa thuật toán kiểm tra xung đột thời gian.
- **Đánh đổi**: Chưa linh hoạt hỗ trợ các ca phẫu thuật hoặc thủ thuật đặc thù kéo dài nhiều giờ (sẽ mở rộng hỗ trợ thời lượng tùy biến ở giai đoạn sau).

---

## 12. Các Giới Hạn Hiện Tại Của Hệ Thống

1. **Chưa có Xác thực & Phân quyền (Authentication & Authorization)**: Hiện tại tất cả các endpoint đều là công khai. Hệ thống cần bổ sung JWT và phân quyền theo Role (`ADMIN`, `RECEPTIONIST`, `DOCTOR`, `PATIENT`).
2. **Khả năng chịu tải đồng thời khi đặt lịch (Concurrent Booking)**: Việc kiểm tra trùng lịch dựa trên truy vấn tuần tự ở tầng ứng dụng, chưa có cơ chế khóa mức CSDL để bảo vệ tuyệt đối khi có hàng trăm lượt đặt lịch đồng thời cho cùng một bác sĩ.
3. **Múi giờ cố định**: Đang cộng cứng 7 tiếng (`+07:00`) cho giờ Việt Nam trong mã nguồn thay vì cho phép cấu hình linh hoạt theo từng phòng khám.
4. **Endpoint nguyên mẫu chưa hoàn thiện**: Các route `/patients/profile`, `/patients/check`, `/patients/search` hiện đang trả về dữ liệu mẫu tĩnh, cần hoàn thiện logic truy vấn CSDL.
5. **Chưa có Phân trang (Pagination)**: Các API danh sách (`/patients`, `/doctors`, `/appointments`) hiện đang trả về toàn bộ danh sách bản ghi, cần bổ sung phân trang để tối ưu hiệu năng khi dữ liệu lớn.
6. **Chưa có bộ Unit Tests tự động**: Hệ thống đang dựa chủ yếu vào kiểm thử thủ công qua Swagger UI.

---

## 13. Lộ Trình Phát Triển (Roadmap)

### Giai đoạn 1: Xây dựng nền tảng nghiệp vụ cốt lõi (Đã hoàn thành)
- [x] Khởi tạo cấu trúc NestJS và cấu hình Prisma ORM với PostgreSQL.
- [x] Thiết kế và chạy migration cho 5 bảng: Bệnh nhân, Bác sĩ, Ca trực, Đơn nghỉ phép, Lịch hẹn.
- [x] Triển khai CRUD cho Bệnh nhân và Bác sĩ kèm validation DTO.
- [x] Triển khai thiết lập ca làm việc hàng tuần với thuật toán chống trùng ca.
- [x] Triển khai quy trình nộp, duyệt, từ chối và hủy đơn xin nghỉ phép của bác sĩ.
- [x] Triển khai logic đặt lịch khám 30 phút với thuật toán kiểm tra 7 bước.
- [x] Triển khai lọc lịch hẹn theo bác sĩ, bệnh nhân, trạng thái và ngày khám (`date`).
- [x] Tích hợp Swagger / OpenAPI documentation tại `/api`.

### Giai đoạn 2: Hoàn thiện nghiệp vụ & Kiểm thử (Đang thực hiện)
- [ ] Hoàn thiện chức năng tìm kiếm bệnh nhân có phân trang trong CSDL.
- [ ] Bổ sung luồng cập nhật trạng thái lịch khám (`CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`).
- [ ] Viết bộ kiểm thử đơn vị (Unit Tests) hoàn chỉnh cho `AppointmentsService`.

### Giai đoạn 3: Bảo mật & Nâng cao hiệu năng (Kế hoạch tiếp theo)
- [ ] Tích hợp Module Authentication (Đăng nhập, Đăng ký, Cấp phát JWT Access Token & Refresh Token).
- [ ] Phân quyền theo vai trò (RBAC) với Guards và Custom Decorators.
- [ ] Áp dụng Transaction và khóa mức CSDL để ngăn chặn Race Condition khi đặt lịch đồng thời.
- [ ] Hỗ trợ cấu hình thời lượng khám linh hoạt theo chuyên khoa.

### Giai đoạn 4: Giao diện người dùng & Đóng gói triển khai (Kế hoạch dài hạn)
- [ ] Xây dựng giao diện Web Frontend bằng React + TypeScript cho lễ tân và bác sĩ.
- [ ] Đóng gói toàn bộ ứng dụng bằng Docker & Docker Compose.
- [ ] Thiết lập quy trình tự động hóa kiểm thử và triển khai CI/CD (GitHub Actions).

---

## 14. Thông Tin Tác Giả & Ngữ Cảnh Dự Án

- **Tên dự án**: Clinic Management System (Hệ Thống Quản Lý Phòng Khám Đa Khoa)
- **Mục đích**: Đồ Án Tốt Nghiệp / Dự Án Học Thuật
- **Kho lưu trữ GitHub**: [https://github.com/Leizjx/clinic-management-system](https://github.com/Leizjx/clinic-management-system)
- **Nền tảng kỹ thuật chính**: Node.js / NestJS / Prisma ORM / PostgreSQL / REST API
