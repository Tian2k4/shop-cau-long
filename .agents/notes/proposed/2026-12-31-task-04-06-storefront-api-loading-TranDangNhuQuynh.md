# Proposal: Task 04.06 · Trạng thái tải API sản phẩm trên storefront

## Metadata
ID: 2026-12-31-task-04-06-storefront-api-loading-TranDangNhuQuynh
Author: AI hỗ trợ triển khai
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-31
Status: approved
Area: frontend/src/storefrontApi.js, frontend/src/main.jsx, frontend/src/styles.css
Architecture Impact: frontend tiêu thụ contract public v1 đã được người dùng chốt; không triển khai API/backend của Gói 03.
Overrides: none
Related Bugs: none

## 1. Vấn đề
Storefront đang khởi tạo dữ liệu từ mock và bỏ qua lỗi khi tải API; người xem không phân biệt được dữ liệu demo, đang tải hoặc lỗi backend.

## 2. Hiện trạng
- Task 04.06 trong workbook yêu cầu thay mock bằng API Gói 03, có trạng thái tải/lỗi.
- Endpoint đã chốt: `GET /api/v1/categories`, `GET /api/v1/products`, `GET /api/v1/products/{id_or_slug}`.
- Danh sách gửi query `q`, `category`, `min_price`, `max_price`, `sort`, `page`; API Gói 03 chưa có trong workspace để kiểm tra response thật.

## 3. Mục tiêu và phạm vi
Storefront chỉ hiển thị sản phẩm trả về từ API; tải danh mục, danh sách có tìm kiếm/lọc/phân trang và chi tiết bằng các endpoint v1 đã chốt. Hiển thị loading, lỗi mạng/HTTP/payload/404 và retry. Giữ UI, card và chi tiết hiện tại; không sửa backend Gói 03.

## 4. Giải pháp
Bỏ mock khỏi state sản phẩm ban đầu. Dùng client API chung cho categories, products và detail; serialize query params, đọc response/pagination, báo lỗi mạng/HTTP/payload và 404, cho phép retry. Khi API lỗi, không hiển thị mock thay thế.

## 5. Phương án khác
Giữ mock fallback sẽ làm dữ liệu demo trông như dữ liệu PostgreSQL; không chọn.

## 6. Tác động
Chỉ đổi React storefront. API collection path và dependency Gói 03 được theo dõi riêng trong proposal `2026-12-31-task-04-06-api-route-contract-TranDangNhuQuynh`.

## 7. Rủi ro
Khi API chưa tồn tại, cửa hàng hiện lỗi cho tới khi Gói 03 triển khai endpoint. Phần này chưa chứng minh dữ liệu PostgreSQL hiển thị.

## 8. Kiểm chứng
- Vite build thành công.
- Review static các trạng thái loading/error/retry và bảo đảm không fallback sang mock.
- Gọi API/PostgreSQL là bước sau khi dependency 03.03 sẵn sàng.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-31
Approval Source: Người dùng chốt: “Chốt sử dụng endpoint chuẩn theo CSDL & API Contract của nhóm là `/api/v1/products` (cùng `/api/v1/categories` và `/api/v1/products/{id_or_slug}`).”
Comments: Phạm vi gồm client frontend cho ba endpoint, query `q`, `category`, `min_price`, `max_price`, `sort`, `page`, loading/error/retry/404 và build. Không bao gồm tạo API Gói 03. Cập nhật theo chỉ thị ngày 2027-01-02.
Scope of Rejection: -

## 10. Next Action
Client frontend theo contract đã review; Vite build đã PASS. Chờ API 03.03 để kiểm tra response thật và dữ liệu PostgreSQL.

