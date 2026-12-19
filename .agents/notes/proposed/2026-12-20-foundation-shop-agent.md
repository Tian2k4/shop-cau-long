# Proposal: Kết nối React, Laravel và PostgreSQL

## Metadata
ID: 2026-12-20-foundation-shop-agent
Author: agent
Owner: Phạm Ngọc Tân
Created: 2026-12-20
Status: approved
Area: gói 01
Architecture Impact: frontend React riêng, Laravel API, PostgreSQL local
Overrides: none
Related Bugs: none

## 1. Vấn đề
Bộ khung cũ chỉ có trang chào Blade; chưa kiểm chứng React gọi Laravel và Laravel kết nối PostgreSQL.

## 2. Hiện trạng
Laravel ở app-web; PHP XAMPP có pdo_pgsql nhưng chưa bật mặc định. Không chỉnh .env đang có.

## 3. Mục tiêu và phạm vi
Một trang React kiểm tra kết nối qua API. PostgreSQL local, không tạo sản phẩm hay sửa schema của gói 03. Giữ trang chào Laravel và test SQLite in-memory.

## 4. Giải pháp
Vite proxy /api sang Laravel khi phát triển. GET /api/health chạy truy vấn đọc select 1, trả 200 khi kết nối được và 503 khi CSDL không phản hồi.

## 5. Phương án khác
Không thay Blade hoặc cấu trúc Laravel; frontend riêng giúp thành viên làm UI độc lập.

## 6. Tác động
Thêm frontend và tùy chọn Docker Compose chỉ chạy local; không chọn nhà cung cấp AI.

## 7. Rủi ro
Không dùng CSDL thật để test, không đưa password vào repo hoặc response; không tự chạy migration trên DB có dữ liệu.

## 8. Kiểm chứng
Test API nhánh 200/503, build React, kiểm luồng HTTP với PostgreSQL và thử trạng thái down.

## 9. Human Review
Decision: Approved
Reviewer: người dùng
Review Date: 2026-12-20
Approval Source: Người dùng chọn “Bắt đầu gói 01: Bộ khung & Chatbot” sau khi chốt ReactJS, PHP + Laravel, PostgreSQL.
Comments: Khởi động bằng phần nền. Mô hình AI chưa chốt.
Scope of Rejection: -

## 10. Next Action
Triển khai và nghiệm thu kết nối local, sau đó phối hợp với gói sản phẩm để dùng dữ liệu thật.
