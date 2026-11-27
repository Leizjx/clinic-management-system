# Clinic Management System — Hệ Thống Quản Lý Phòng Khám

Dịch vụ Backend RESTful API được xây dựng bằng **NestJS 11**, **Prisma ORM 6** và **PostgreSQL** phục vụ quản lý quy trình vận hành phòng khám đa khoa. Hệ thống tập trung vào nghiệp vụ quản lý bệnh nhân, bác sĩ, thiết lập ca trực hàng tuần, xét duyệt đơn nghỉ phép và thuật toán kiểm tra xung đột thời gian khi đặt lịch khám.

> **Ngữ cảnh dự án**: Đây là dự án học thuật / Đồ án tốt nghiệp ở giai đoạn **MVP (Minimum Viable Product)** nhằm chứng minh năng lực thiết kế kiến trúc phân tầng, mô hình hóa dữ liệu quan hệ và giải quyết bài toán xung đột lịch trình ở tầng ứng dụng. Dự án hiện **chưa triển khai môi trường sản xuất (Not Production-Ready)**.

---

## Tóm Tắt Nhanh (3 Phút Cho Nhà Tuyển Dụng & Mentor)

- **Kiến trúc**: Modular Monolith với NestJS, tách biệt các domain: `Patients`, `Doctors`, `DoctorSchedules`, `DoctorTimeOffs`, `Appointments`.
- **Cơ chế DI dữ liệu**: `PrismaService` kế thừa `PrismaClient` và hiện được khai báo cục bộ trong mảng `providers` của từng module nghiệp vụ.
- **Logic cốt lõi**: Thuật toán kiểm tra giao thoa khoảng thời gian ($\text{newStart} < \text{existingEnd} \land \text{newEnd} > \text{existingStart}$) để chống trùng ca trực, trùng đơn nghỉ và trùng lịch hẹn 30 phút.
- **Hiện trạng bảo mật**: **Chưa có Authentication & RBAC**. Toàn bộ endpoint hiện đang mở (public); các vai trò Admin, Receptionist, Doctor, Patient hiện chỉ là đối tượng thiết kế định hướng.
- **Hiện trạng kiểm thử**: **Chủ yếu kiểm thử thủ công qua Swagger UI**. Các file unit/e2e tests hiện là khung mặc định của framework, chưa cấu hình mock database.

---

## Mục Lục

- [1. Phân Loại Trạng Thái Tính Năng](#1-phân-loại-trạng-thái-tính-năng)
- [2. Công Nghệ & Yêu Cầu Môi Trường](#2-công-nghệ--yêu-cầu-môi-trường)
- [3. Kiến Trúc Hệ Thống & Dependency Injection](#3-kiến-trúc-hệ-thống--dependency-injection)
- [4. Thiết Kế Cơ Sở Dữ Liệu (ERD)](#4-thiết-kế-cơ-sở-dữ-liệu-erd)
- [5. Quy Tắc Nghiệp Vụ & Thuật Toán Xếp Lịch](#5-quy-tắc-nghiệp-vụ--thuật-toán-xếp-lịch)
- [6. Danh Sách API & Hướng Dẫn Swagger](#6-danh-sách-api--hướng-dẫn-swagger)
- [7. Cấu Trúc Thư Mục](#7-cấu-trúc-thư-mục)
- [8. Hướng Dẫn Cài Đặt & Chạy Cục Bộ](#8-hướng-dẫn-cài-đặt--chạy-cục-bộ)
- [9. Đánh Giá Hiện Trạng Kiểm Thử](#9-đánh-giá-hiện-trạng-kiểm-thử)
- [10. Quyết Định Kỹ Thuật & Đánh Đổi](#10-quyết-định-kỹ-thuật--đánh-đổi)
- [11. Giới Hạn Kỹ Thuật Hiện Tại](#11-giới-hạn-kỹ-thuật-hiện-tại)
- [12. Lộ Trình Phát Triển (Roadmap)](#12-lộ-trình-phát-triển-roadmap)
- [13. Thông Tin Tác Giả & Mã Nguồn](#13-thông-tin-tác-giả--mã-nguồn)

---

## 1. Phân Loại Trạng Thái Tính Năng

Nhằm đảm bảo tính minh bạch khi đánh giá dự án, các tính năng được phân định rõ ràng theo 3 trạng thái:

| Module / Tính Năng | Chi Tiết Nghiệp Vụ | Trạng Thái Code | Trạng Thái Kiểm Thử |
|---|---|:---:|:---:|
| **Quản lý Bệnh nhân** | CRUD hồ sơ bệnh nhân, validate số điện thoại Việt Nam (`^0\d{9}$`). | **Đã code** | Kiểm thử thủ công |
| **Endpoint Bệnh nhân mẫu** | Route `/patients/profile`, `/patients/check`, `/patients/search` trả dữ liệu mock. | **Đang phát triển** | Kiểm thử thủ công |
| **Quản lý Bác sĩ** | CRUD danh bạ bác sĩ và chuyên khoa khám bệnh. | **Đã code** | Kiểm thử thủ công |
| **Ca làm việc của Bác sĩ** | Thiết lập ca trực tuần; kiểm tra `startTime < endTime`; chặn ca làm việc bị trùng. | **Đã code** | Kiểm thử thủ công |
| **Đơn nghỉ phép của Bác sĩ** | Nộp đơn nghỉ; các action duyệt (`approve`), từ chối (`reject`), hủy đơn (`cancel`). | **Đã code** | Kiểm thử thủ công |
| **Đặt lịch khám bệnh** | Đặt lịch 30p; kiểm tra ca trực, loại trừ ngày nghỉ đã duyệt, kiểm tra trùng giờ. | **Đã code** | Kiểm thử thủ công |
| **Lọc danh sách lịch hẹn** | Truy vấn lịch hẹn theo `doctorId`, `patientId`, `status`, `date` (`YYYY-MM-DD`). | **Đã code** | Kiểm thử thủ công |
| **Xác thực dữ liệu DTO** | Global `ValidationPipe` với `whitelist: true`, `forbidNonWhitelisted: true`. | **Đã code** | Kiểm thử thủ công |
| **Tài liệu hóa OpenAPI** | Tích hợp Swagger UI trực quan tại đường dẫn `/api`. | **Đã code** | Kiểm thử thủ công |
| **Xác thực & Phân quyền** | Đăng nhập JWT, bảo vệ route bằng Guards cho Admin, Doctor, Receptionist, Patient. | **Dự kiến** | Chưa có |
| **Cổng Bệnh nhân (Self-Service)**| Giao diện người bệnh tự tra cứu và đặt lịch khám online. | **Dự kiến** | Chưa có |
| **Chat Bác sĩ — Bệnh nhân** | Kênh tư vấn / trao đổi trực tuyến thời gian thực giữa bác sĩ và bệnh nhân. | **Dự kiến** | Chưa có |
| **Khóa chống race condition** | Khóa mức CSDL hoặc PostgreSQL Exclusion Constraint cho concurrent booking. | **Dự kiến** | Chưa có |

---

## 2. Công Nghệ & Yêu Cầu Môi Trường

### Yêu Cầu Môi Trường (System Prerequisites)
- **Node.js**: **Phiên bản `>= 20.0.0`** (Khuyến nghị **Node.js v20.x LTS** hoặc **v22.x LTS**; bắt buộc cho NestJS 11).
- **Hệ quản trị CSDL**: **PostgreSQL** phiên bản `>= 14`.
- **Trình quản lý gói**: **npm** (đi kèm Node.js).

### Công Nghệ Thực Tế Được Xác Minh Từ Source Code
- **Framework**: [NestJS](https://nestjs.com/) `v11.0.1` (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`).
- **Ngôn ngữ**: [TypeScript](https://www.typescriptlang.org/) `v5.7.3`.
- **ORM**: [Prisma ORM](https://www.prisma.io/) `v6.19.3` (`@prisma/client` & `prisma` CLI).
- **Validation**: `class-validator` `v0.15.1`, `class-transformer` `v0.5.1`.
- **API Documentation**: `@nestjs/swagger` `v11.4.8`.
- **Linting & Formatting**: ESLint `v9.18.0`, Prettier `v3.4.2`.
- **Test Runner (Scaffold)**: Jest `v30.0.0`, `ts-jest` `v29.2.5`, Supertest `v7.0.0`.

---

## 3. Kiến Trúc Hệ Thống & Dependency Injection

### Luồng Xử Lý Yêu Cầu

```mermaid
flowchart TD
    Client["Client / Người gọi API\n(Postman, Swagger UI)"]

    subgraph NestJS_App ["Ứng dụng NestJS Modular Monolith"]
        ValidationPipe["Global ValidationPipe\n(class-validator / Loại bỏ thuộc tính lạ)"]
        Controller["Controllers\n(Điều hướng HTTP, Swagger Decorators)"]
        Service["Services\n(Thực thi quy tắc nghiệp vụ & kiểm tra xung đột)"]
        PrismaService["PrismaService\n(extends PrismaClient implements OnModuleInit)"]
    end

    DB[("Cơ sở dữ liệu PostgreSQL\n(Bảng, Khóa ngoại, Enums, Chỉ mục)")]

    Client -->|HTTP Request| ValidationPipe
    ValidationPipe -->|DTO hợp lệ| Controller
    Controller -->|Gọi hàm domain| Service
    Service -->|Truy vấn Type-safe| PrismaService
    PrismaService -->|SQL / Connection Pool| DB
    DB -->|Kết quả bản ghi| PrismaService
    PrismaService -->|Model Entities| Service
    Service -->|Dữ liệu Domain / Exceptions| Controller
    Controller -->|JSON Response| Client
```

### Kiến Trúc Dependency Injection Của `PrismaService`
- File `backend/src/prisma/schema.service.ts` định nghĩa:
  ```typescript
  @Injectable()
  export class PrismaService extends PrismaClient implements OnModuleInit {
    async onModuleInit() {
      await this.$connect();
    }
  }
  ```
- **Hiện trạng triển khai**: Thay vì được đóng gói trong một `@Global()` `PrismaModule` dùng chung, `PrismaService` hiện đang được khai báo độc lập trong mảng `providers` của từng module nghiệp vụ (`AppointmentsModule`, `PatientsModule`, `DoctorsModule`, `DoctorSchedulesModule`, `DoctorTimeOffsModule`).
- **Đánh giá kiến trúc**: Cách làm này hoạt động tốt ở quy mô hiện tại nhưng khiến mỗi module tự quản lý một instance kết nối riêng. Hướng tối ưu tiếp theo là trích xuất thành một `PrismaModule` toàn cục để quản lý connection pool tập trung.

---

## 4. Thiết Kế Cơ Sở Dữ Liệu (ERD)

### Sơ Đồ Thực Thể — Quan Hệ

```mermaid
erDiagram
    Patient ||--o{ Appointment : "đặt lịch"
    Doctor ||--o{ Appointment : "tiếp nhận"
    Doctor ||--o{ DoctorSchedule : "ca làm việc"
    Doctor ||--o{ DoctorTimeOff : "nghỉ phép"

    Patient {
        Int id PK "Khóa chính tự tăng"
        String name "Họ tên bệnh nhân"
        String phone "Số điện thoại"
        DateTime createdAt "Thời điểm tạo"
        DateTime updatedAt "Thời điểm cập nhật"
    }

    Doctor {
        Int id PK "Khóa chính tự tăng"
        String name "Họ tên bác sĩ"
        String specialty "Chuyên khoa"
        DateTime createdAt "Thời điểm tạo"
    }

    Appointment {
        Int id PK "Khóa chính tự tăng"
        Int patientId FK "Khóa ngoại trỏ Patient"
        Int doctorId FK "Khóa ngoại trỏ Doctor"
        DateTime appointmentDate "Thời điểm bắt đầu khám"
        Int durationMinutes "Thời lượng khám (mặc định 30p)"
        String status "Trạng thái (mặc định PENDING)"
    }

    DoctorSchedule {
        Int id PK "Khóa chính tự tăng"
        Int doctorId FK "Khóa ngoại trỏ Doctor"
        Int dayOfWeek "Thứ trong tuần (0: CN, 1-6: T2-T7)"
        String startTime "Giờ bắt đầu ca (HH:mm)"
        String endTime "Giờ kết thúc ca (HH:mm)"
    }

    DoctorTimeOff {
        Int id PK "Khóa chính tự tăng"
        Int doctorId FK "Khóa ngoại trỏ Doctor"
        DateTime startTime "Thời điểm bắt đầu nghỉ"
        DateTime endTime "Thời điểm kết thúc nghỉ"
        String reason "Lý do xin nghỉ"
        TimeOffStatus status "Trạng thái đơn (Enum)"
        DateTime createdAt "Thời điểm tạo"
        DateTime updatedAt "Thời điểm cập nhật"
    }
```

### Điểm Cần Lưu Ý Trong Schema
- **`DoctorTimeOff.status`** sử dụng Prisma Enum `TimeOffStatus`: `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`.
- **`Appointment.status`** hiện đang lưu dưới dạng **`String` thuần** (mặc định `"PENDING"`), chưa được ràng buộc bằng Enum ở mức cơ sở dữ liệu.
- **Chỉ mục (Indexes)** đã đánh:
  - `DoctorSchedule`: `@@index([doctorId, dayOfWeek])` hỗ trợ tra cứu ca trực của bác sĩ.
  - `DoctorTimeOff`: `@@index([doctorId, startTime])` hỗ trợ kiểm tra lịch nghỉ khi đặt hẹn.

---

## 5. Quy Tắc Nghiệp Vụ & Thuật Toán Xếp Lịch

### Pipeline Kiểm Tra Đặt Lịch Khám (7 Bước)

Khi gọi `POST /appointments`, hàm `AppointmentsService.create` thực hiện kiểm tra tuần tự ở tầng ứng dụng:

```text
[Yêu cầu đặt lịch hẹn mới]
          │
          ▼
1. Bệnh nhân có tồn tại? ────────► (Không) ──► 404 Not Found ("Không tìm thấy bệnh nhân")
          │ (Có)
          ▼
2. Bác sĩ có tồn tại? ───────────► (Không) ──► 404 Not Found ("Không tìm thấy bác sĩ")
          │ (Có)
          ▼
3. Thời gian hợp lệ & tương lai? ► (Không) ──► 400 Bad Request ("Không thể đặt lịch khám trong quá khứ")
          │ (Có)
          ▼
4. Nằm trong ca trực bác sĩ? ───► (Không) ──► 400 Bad Request ("Thời gian khám nằm ngoài ca làm việc của bác sĩ")
          │ (Có)
          ▼
5. Bác sĩ có đơn nghỉ APPROVED? ─► (Có) ────► 409 Conflict ("Bác sĩ đã được duyệt nghỉ trong thời gian này")
          │ (Không)
          ▼
6. Bác sĩ đã có lịch hẹn khác? ──► (Có) ────► 409 Conflict ("Bác sĩ đã có lịch khám trong thời gian này")
          │ (Không)
          ▼
7. Lưu lịch hẹn vào CSDL ────────► 201 Created (Thời lượng: 30 phút, Trạng thái: PENDING)
```

### Thuật Toán Kiểm Tra Giao Thoa Thời Gian (Overlap Detection)

Hệ thống áp dụng điều kiện giao nhau giữa hai khoảng thời gian $[A_{\text{start}}, A_{\text{end}}]$ và $[B_{\text{start}}, B_{\text{end}}]$:

$$\text{Xung đột} \iff A_{\text{start}} < B_{\text{end}} \land A_{\text{end}} > B_{\text{start}}$$

- **Ca trực trùng giờ** (`DoctorSchedulesService`): So sánh `startTime < newEndTime` và `endTime > newStartTime` của cùng một bác sĩ trên cùng một `dayOfWeek`.
- **Đơn nghỉ phép trùng** (`DoctorTimeOffsService`): So sánh `startTime < newEnd` và `endTime > newStart` với các đơn đang `PENDING` hoặc `APPROVED`.
- **Lịch hẹn trùng đơn nghỉ đã duyệt** (`AppointmentsService`): Lọc đơn `status = 'APPROVED'` giao với khoảng `[appointmentDate, appointmentDate + 30m]`.
- **Lịch hẹn trùng lịch hẹn khác** (`AppointmentsService`): Lọc lịch hẹn chưa hủy (`status != 'CANCELLED'`) giao thoa trong khoảng 30 phút.

### Xử Lý Ca Trực & Múi Giờ
- Lịch hẹn được chuyển đổi sang giờ Việt Nam (`UTC+7`) để lấy đúng thứ trong tuần (`getUTCDay()`).
- Thời gian được quy đổi thành **số phút tính từ 00:00 đầu ngày**:
  $$\text{startMinutes} = \text{hours} \times 60 + \text{minutes}, \quad \text{endMinutes} = \text{startMinutes} + 30$$
- Lịch hẹn hợp lệ khi nằm trọn vẹn trong ít nhất một ca trực: $\text{startMinutes} \ge \text{shiftStart}$ và $\text{endMinutes} \le \text{shiftEnd}$.

### Vòng Đời Đơn Nghỉ Phép (`DoctorTimeOff`)

```mermaid
stateDiagram-v2
    [*] --> PENDING: POST /doctor-time-offs (Bác sĩ gửi đơn)
    PENDING --> APPROVED: PATCH /:id/approve (Admin duyệt)
    PENDING --> REJECTED: PATCH /:id/reject (Admin từ chối)
    PENDING --> CANCELLED: PATCH /:id/cancel (Bác sĩ hủy đơn)
    APPROVED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```
*Lưu ý: Chỉ các đơn đang ở trạng thái `PENDING` mới được phép thao tác. Gọi thao tác trên đơn đã xử lý sẽ nhận lỗi `409 ConflictException`.*

---

## 6. Danh Sách API & Hướng Dẫn Swagger

### Truy Cập Swagger UI
Khởi động ứng dụng cục bộ và mở trình duyệt tại:
```text
http://localhost:3000/api
```

---

### Danh Sách Endpoints Chi Tiết

#### Module Bệnh Nhân (`/patients`)
| Method | Endpoint | Mô Tả | Body / Query | Trạng Thái |
|---|---|---|---|:---:|
| `GET` | `/patients` | Lấy danh sách toàn bộ bệnh nhân | Không | **Đã code** |
| `GET` | `/patients/:id` | Xem chi tiết bệnh nhân theo ID | Param: `id` | **Đã code** |
| `POST` | `/patients` | Thêm mới bệnh nhân | Body: `{ name: string, phone: string }` | **Đã code** |
| `PATCH` | `/patients/:id` | Cập nhật họ tên bệnh nhân | Param: `id`, Body: `{ name?: string }` | **Đã code** |
| `DELETE` | `/patients/:id` | Xóa bệnh nhân theo ID | Param: `id` | **Đã code** |
| `GET` | `/patients/profile` | Mock endpoint profile | Không | **Đang phát triển** |
| `GET` | `/patients/check` | Mock endpoint kiểm tra SĐT | Không | **Đang phát triển** |
| `GET` | `/patients/search` | Mock endpoint tìm kiếm | Query: `name`, `page` | **Đang phát triển** |

#### Module Bác Sĩ (`/doctors`)
| Method | Endpoint | Mô Tả | Body / Query | Trạng Thái |
|---|---|---|---|:---:|
| `GET` | `/doctors` | Lấy danh sách toàn bộ bác sĩ | Không | **Đã code** |
| `GET` | `/doctors/:id` | Xem chi tiết bác sĩ theo ID | Param: `id` | **Đã code** |
| `POST` | `/doctors` | Thêm hồ sơ bác sĩ mới | Body: `{ name: string, specialty: string }` | **Đã code** |
| `PATCH` | `/doctors/:id` | Cập nhật thông tin bác sĩ | Param: `id`, Body: `{ name?: string, specialty?: string }` | **Đã code** |
| `DELETE` | `/doctors/:id` | Xóa hồ sơ bác sĩ | Param: `id` | **Đã code** |

#### Module Ca Làm Việc Bác Sĩ (`/doctor-schedules`)
| Method | Endpoint | Mô Tả | Body / Query | Trạng Thái |
|---|---|---|---|:---:|
| `POST` | `/doctor-schedules` | Thiết lập ca làm việc tuần | Body: `{ doctorId, dayOfWeek, startTime, endTime }` | **Đã code** |
| `GET` | `/doctor-schedules` | Lấy toàn bộ ca làm việc | Không (sắp xếp theo `dayOfWeek`, `startTime`) | **Đã code** |
| `GET` | `/doctor-schedules/doctor/:doctorId` | Ca làm việc của 1 bác sĩ | Param: `doctorId` | **Đã code** |

#### Module Đơn Nghỉ Phép Bác Sĩ (`/doctor-time-offs`)
| Method | Endpoint | Mô Tả | Body / Query | Trạng Thái |
|---|---|---|---|:---:|
| `POST` | `/doctor-time-offs` | Bác sĩ gửi đơn xin nghỉ | Body: `{ doctorId, startTime, endTime, reason }` | **Đã code** |
| `PATCH` | `/doctor-time-offs/:id/approve` | Duyệt đơn xin nghỉ | Param: `id` | **Đã code** |
| `PATCH` | `/doctor-time-offs/:id/reject` | Từ chối đơn xin nghỉ | Param: `id` | **Đã code** |
| `PATCH` | `/doctor-time-offs/:id/cancel` | Bác sĩ hủy đơn chờ duyệt | Param: `id` | **Đã code** |
| `GET` | `/doctor-time-offs` | Lấy danh sách đơn nghỉ | Query: `status` (`PENDING`, `APPROVED`,...) | **Đã code** |

#### Module Lịch Hẹn Khám (`/appointments`)
| Method | Endpoint | Mô Tả | Body / Query | Trạng Thái |
|---|---|---|---|:---:|
| `POST` | `/appointments` | Đặt lịch khám 30 phút | Body: `{ patientId, doctorId, appointmentDate }` | **Đã code** |
| `GET` | `/appointments` | Lấy danh sách lịch hẹn | Query: `doctorId?`, `patientId?`, `status?`, `date?` | **Đã code** |

---

## 7. Cấu Trúc Thư Mục

```text
clinic-management-system/
├── backend/
│   ├── prisma/
│   │   ├── migrations/               # Lịch sử 6 bản migration quan hệ
│   │   └── schema.prisma             # Định nghĩa 5 Models & Enum
│   ├── src/
│   │   ├── appointments/             # Module quản lý & kiểm tra xung đột lịch hẹn
│   │   ├── doctor-schedules/         # Module thiết lập ca làm việc định kỳ
│   │   ├── doctor-time-offs/         # Module quản lý vòng đời đơn xin nghỉ
│   │   ├── doctors/                  # Module quản lý danh bạ bác sĩ
│   │   ├── patients/                 # Module quản lý hồ sơ bệnh nhân
│   │   ├── prisma/
│   │   │   └── schema.service.ts     # Provider PrismaService kế thừa PrismaClient
│   │   ├── app.module.ts             # Root Module tổng hợp các Feature Modules
│   │   └── main.ts                   # Entry point, ValidationPipe, Swagger config
│   ├── test/                         # Scaffold kiểm thử e2e của NestJS
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── .gitignore
└── README.md
```

---

## 8. Hướng Dẫn Cài Đặt & Chạy Cục Bộ

### Bước 1: Clone Repository
```bash
git clone https://github.com/Leizjx/clinic-management-system.git
cd clinic-management-system/backend
```

### Bước 2: Cài Đặt Thư Viện
> Đảm bảo máy đã cài đặt **Node.js `>= 20.0.0`**.
```bash
npm install
```

### Bước 3: Tạo Cơ Sở Dữ Liệu PostgreSQL
Khởi tạo cơ sở dữ liệu `clinic_management` trên PostgreSQL cục bộ:
```bash
# Cách 1: Sử dụng PostgreSQL CLI
psql -U postgres -c "CREATE DATABASE clinic_management;"

# Cách 2: Sử dụng lệnh createdb (nếu có trong PATH)
createdb -U postgres clinic_management
```

### Bước 4: Cấu Hình Biến Môi Trường
Sao chép file `.env.example` thành `.env`:
```bash
cp .env.example .env
```
Cập nhật chuỗi kết nối vào file `backend/.env`:
```env
# Chuỗi kết nối PostgreSQL thực tế của bạn
DATABASE_URL="postgresql://postgres:mat_khau_cua_ban@localhost:5432/clinic_management?schema=public"

# Cổng khởi chạy (mặc định 3000)
PORT=3000
```

### Bước 5: Chạy Migration & Sinh Prisma Client
```bash
# Áp dụng các migration vào CSDL
npx prisma migrate dev

# Sinh kiểu dữ liệu Type-safe cho Prisma Client
npx prisma generate
```

### Bước 6: Khởi Động Máy Chủ Development
```bash
npm run start:dev
```
Máy chủ khởi chạy tại `http://localhost:3000`. Truy cập Swagger UI tại `http://localhost:3000/api`.

---

## 9. Đánh Giá Hiện Trạng Kiểm Thử

- **Kiểm thử thủ công (Manual Testing)**: Các kịch bản tạo bệnh nhân, thêm bác sĩ, gán ca trực, gửi và duyệt nghỉ phép, đặt lịch khám thành công và các trường hợp lỗi (trùng ca trực, ngoài ca, trùng ngày nghỉ, trùng lịch khám) đã được kiểm thử thủ công qua Swagger UI.
- **Kiểm thử tự động (Automated Testing)**:
  - Các file kiểm thử đơn vị (`*.spec.ts`) và e2e (`test/app.e2e-spec.ts`) hiện tại là **khung mặc định được sinh tự động bởi Nest CLI**.
  - Dự án **chưa triển khai mock database** hoặc chạy test suites tự động trong pipeline CI/CD. Do đó, dự án không tự nhận có chỉ số test coverage hoàn chỉnh.

---

## 10. Quyết Định Kỹ Thuật & Đánh Đổi

| Quyết Định Kỹ Thuật | Lý Do Lựa Chọn | Đánh Đổi Chấp Nhận | Hướng Cải Tiến Tiếp Theo |
|---|---|---|---|
| **Modular Monolith** | Giữ mã nguồn đơn giản, dễ debug, phù hợp quy mô MVP của phòng khám. | Các module cần kỷ luật phân tách tốt để tránh coupling. | Tách Shared Module dùng chung DTO và Constants. |
| **Prisma ORM & Migrations** | Type-safety từ CSDL lên code TypeScript, migration minh bạch. | Khó viết raw query khóa dòng hoặc lệnh SQL nâng cao. | Sử dụng `$queryRaw` khi cần khóa dòng giao dịch. |
| **Validation ở Application Layer** | Trả về thông báo lỗi chi tiết, thân thiện cho từng tình huống nghiệp vụ. | Tiềm ẩn nguy cơ Race Condition khi có request đồng thời. | Bổ sung PostgreSQL Range Constraint hoặc Transaction Lock. |
| **Cố định thời lượng khám 30p** | Chuẩn hóa các slot khám trong ca trực, đơn giản hóa tính toán lịch. | Không hỗ trợ ca phẫu thuật hoặc thủ thuật kéo dài nhiều giờ. | Bổ sung trường `durationMinutes` tùy biến theo chuyên khoa. |

---

## 11. Giới Hạn Kỹ Thuật Hiện Tại

Hệ thống được phát triển với tinh thần kỹ thuật trung thực, ghi nhận rõ các giới hạn cần tiếp tục giải quyết:

1. **Chưa có Authentication & Phân Quyền (RBAC)**: Toàn bộ API hiện là công khai. Các vai trò Admin, Receptionist, Doctor, Patient hiện chưa có cơ chế JWT hay Guards bảo vệ.
2. **Nguy cơ Race Condition khi Đặt Lịch Đồng Thời (Concurrent Booking)**: Việc kiểm tra trùng lịch hiện dùng mẫu `findFirst` $\to$ `create` ở tầng ứng dụng. Nếu hai request gửi cùng mili-giây vào cùng một slot, cả hai có thể cùng vượt qua bước kiểm tra trước khi kịp lưu vào CSDL.
3. **Validation Ngày Chưa Hoàn Chỉnh**: Biểu thức chính quy `^\d{4}-\d{2}-\d{2}$` ở `AppointmentsService.findAll` không chặn các ngày ảo (như `2026-02-31`), và điều kiện kiểm tra chuỗi ISO chưa xử lý triệt để lệch múi giờ.
4. **`Appointment.status` Chưa Được Chuẩn Hóa Bằng Enum**: Khác với `DoctorTimeOff` dùng Enum `TimeOffStatus`, trường `Appointment.status` là `String` thuần, chưa có ràng buộc cứng ở mức CSDL.
5. **Chưa Xử Lý Tác Động Khi Duyệt Đơn Nghỉ Phép**: Khi Admin duyệt đơn xin nghỉ (`approve`), hệ thống chưa tự động quét, cảnh báo hoặc hỗ trợ dời lịch cho các lịch hẹn khám đã được đặt trước đó trong khoảng thời gian bác sĩ nghỉ.
6. **Múi Giờ Cố Định**: Thời gian đang được cộng cứng 7 tiếng (`+07:00`) cho giờ Việt Nam trong code service thay vì cho phép cấu hình theo từng cơ sở phòng khám.
7. **Chưa Có Phân Trang (Pagination)**: Các endpoint lấy danh sách hiện trả về toàn bộ bản ghi.

---

## 12. Lộ Trình Phát Triển (Roadmap)

### Giai Đoạn 1: Nghiệp Vụ Cốt Lõi (Đã Hoàn Thành)
- [x] Khởi tạo NestJS 11, Prisma ORM 6 và kết nối PostgreSQL.
- [x] 6 bản migration CSDL cho Patients, Doctors, Schedules, TimeOffs, Appointments.
- [x] Nghiệp vụ CRUD Bệnh nhân và Bác sĩ với validation DTO.
- [x] Thiết lập ca trực tuần và thuật toán chống trùng ca làm việc.
- [x] Quản lý vòng đời đơn nghỉ phép (nộp đơn, duyệt, từ chối, hủy).
- [x] Logic đặt lịch khám 30 phút với quy trình kiểm tra 7 bước.
- [x] Lọc lịch hẹn theo bác sĩ, bệnh nhân, trạng thái và ngày khám.
- [x] Tích hợp tài liệu Swagger UI tại `/api`.

### Giai Đoạn 2: Nâng Cấp Nghiệp Vụ & An Toàn Dữ Liệu (Đang Triển Khai)
- [ ] Chuẩn hóa `Appointment.status` thành Prisma Enum (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`).
- [ ] Xử lý tác động khi duyệt đơn nghỉ phép: Tự động cảnh báo hoặc gắn cờ các lịch hẹn bị trùng với lịch nghỉ đã duyệt.
- [ ] Bổ sung cơ chế quản lý / hủy các đơn nghỉ phép đã từng được duyệt (`APPROVED`).
- [ ] Hoàn thiện phân trang (`page`, `limit`) cho danh sách bệnh nhân và lịch hẹn.
- [ ] Viết bộ kiểm thử đơn vị (Unit Tests) hoàn chỉnh cho `AppointmentsService`.

### Giai Đoạn 3: Bảo Mật, Concurrency & Cổng Bệnh Nhân (Kế Hoạch Tiếp Theo)
- [ ] Hệ thống Authentication (JWT, Refresh Token, mã hóa mật khẩu bcrypt).
- [ ] Role-Based Access Control (RBAC) thực thi quyền hạn theo vai trò Admin, Receptionist, Doctor, Patient.
- [ ] Xử lý chống Race Condition bằng Database Locking (`SELECT FOR UPDATE`) hoặc PostgreSQL Exclusion Constraint.
- [ ] Cổng thông tin bệnh nhân tự phục vụ (**Patient Self-Service Portal**): Tra cứu hồ sơ và chủ động đặt lịch khám online.

### Giai Đoạn 4: Tư Vấn Trực Tuyến & Đóng Gói (Kế Hoạch Dài Hạn)
- [ ] Kênh nhắn tin / tư vấn trực tuyến giữa Bác sĩ và Bệnh nhân (**Doctor–Patient Chat/Consultation**).
- [ ] Giao diện Web Frontend hoàn chỉnh bằng React + TypeScript.
- [ ] Đóng gói Docker & Docker Compose, thiết lập CI/CD với GitHub Actions.

---

## 13. Thông Tin Tác Giả & Mã Nguồn

- **Đồ án**: Hệ Thống Quản Lý Phòng Khám (Clinic Management System)
- **Tác giả / GitHub**: [Leizjx](https://github.com/Leizjx)
- **Kho lưu trữ mã nguồn**: [https://github.com/Leizjx/clinic-management-system](https://github.com/Leizjx/clinic-management-system)
- **Ngôn ngữ tài liệu**: Tiếng Việt (Bản chuẩn kỹ thuật cho Portfolio)
