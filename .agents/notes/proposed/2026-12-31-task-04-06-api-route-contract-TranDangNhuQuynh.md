# Proposal: Task 04.06 · Tích hợp API đọc sản phẩm

## Metadata
ID: 2026-12-31-task-04-06-api-route-contract-TranDangNhuQuynh
Author: AI hỗ trợ triển khai
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-31
Status: approved
Area: frontend/src/main.jsx, app-web/routes/api.php
Architecture Impact: Thống nhất URL public của API sản phẩm giữa bảng công việc, API Contract, frontend và Laravel Gói 03.
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 04.06 yêu cầu thay dữ liệu giả bằng API đọc của Gói 03. Bảng công việc hiện ghi `GET /api/products` ở tiêu chí liên quan của Task 01.04; sheet `CSDL & API Contract` ghi `GET /products` (Laravel thường thêm tiền tố `/api`); frontend hiện gọi `/api/v1/products` theo note 04.02 cũ. Repo hiện chưa khai báo route/controller public đọc sản phẩm.

## 2. Hiện trạng
- Workbook `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 9: 04.06 phụ thuộc 04.03–04.05 và 03.03; thay mock bằng API Gói 03; nghiệm thu có dữ liệu từ PostgreSQL cùng trạng thái tải/lỗi.
- Sheet `CSDL & API Contract`: API sản phẩm GET `/products`, public, do Gói 03 sở hữu; chi tiết GET `/products/{id_or_slug}`.
- `frontend/src/main.jsx` đã gọi `/api/v1/products?per_page=100`, khởi tạo sản phẩm từ mock và bỏ qua lỗi fetch.
- `app-web/routes/api.php` chưa có route public sản phẩm; chưa tìm thấy ProductController hoặc implementation của dependency 03.03 trong repo.
- Dependency 04.05 còn trạng thái `validation` trong status local; chưa có browser smoke check.

## 3. Mục tiêu và phạm vi
Chốt URL collection public để Gói 03 triển khai và Gói 04 tiêu thụ đúng contract. Chỉ tiếp tục nối DB sau khi endpoint 03.03 tồn tại và dependency được xác nhận. Phần frontend loading/error/retry độc lập được ghi nhận trong implementation của Task 04.06.

## 4. Giải pháp
Chốt theo yêu cầu người dùng: dùng các URL public có version `/api/v1/categories`, `/api/v1/products` và `/api/v1/products/{id_or_slug}`. Danh sách nhận query `q`, `category`, `min_price`, `max_price`, `sort`, `page` và `in_stock` theo contract bảng; detail nhận ID hoặc slug. Frontend dùng cùng prefix và không tạo route backend thay thế Gói 03.

## 5. Phương án khác
Giữ hai URL song song làm tăng nguy cơ lệch contract; không chọn. Dùng mock khi API lỗi sẽ khiến người xem nhầm dữ liệu demo là dữ liệu PostgreSQL; không chọn.

## 6. Tác động
Đụng điểm nối Gói 03/Gói 04 và cách Laravel expose public API. Không đổi DB schema, stack hoặc nghiệp vụ sản phẩm.

## 7. Rủi ro
Nếu 03.03 chưa cung cấp endpoint/payload tương ứng, Task 04.06 không thể đạt nghiệm thu dữ liệu PostgreSQL. Loading/error state vẫn cho phép UI phản hồi rõ khi backend chưa sẵn sàng.

## 8. Kiểm chứng
- Xác nhận một URL duy nhất trong workbook/contract, Laravel route và frontend.
- Với API hoạt động: response có ít nhất một sản phẩm từ PostgreSQL và storefront map đúng giá, tồn kho, danh mục, thumbnail, specs.
- Với lỗi mạng/HTTP/payload: hiển thị lỗi rõ và nút thử lại; không render mock thay dữ liệu thật.
- Build frontend và review trạng thái loading/error/retry.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-31
Approval Source: Người dùng chốt: “Chốt sử dụng endpoint chuẩn theo CSDL & API Contract của nhóm là `/api/v1/products` (cùng `/api/v1/categories` và `/api/v1/products/{id_or_slug}`).”
Comments: Danh sách nhận query `q`, `category`, `min_price`, `max_price`, `sort`, `page`. Quyết định được xác nhận lại ngày 2027-01-02; không bao gồm tạo backend API của Gói 03.
Scope of Rejection: -

## 10. Next Action
Triển khai client storefront theo các endpoint v1 đã duyệt; chạy build và ghi nhận API backend 03.03 nếu chưa có trong workspace.
