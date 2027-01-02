# Proposal: Quản trị danh mục và sản phẩm - Gói 03

## Metadata
ID: 2026-12-27-product-admin-nguyenthanhtam
Author: Copilot
Owner: Nguyễn Thanh Tâm
Created: 2026-12-27
Status: approved
Area: app-web và frontend
Architecture Impact: Thêm migration category/product, API REST `/api/v1`, Sanctum role guard và giao diện Admin React.
Overrides: none
Related Bugs: none

## 1. Vấn đề
Gói 03 cần cung cấp migration/seeder, API đọc/sửa danh mục và sản phẩm, giao diện quản trị và kiểm thử quyền cho gói 04/01/05.

## 2. Hiện trạng
Repo đã có React mẫu nhưng chưa có bảng categories/products, API công khai hoặc API CRUD Admin.

## 3. Mục tiêu và phạm vi
Hoàn thành Task 03.01–03.08 trong phạm vi Backend/CSDL/React Admin. Không triển khai luồng đăng nhập/OAuth, giỏ hàng, đơn hàng, thanh toán, email hoặc chatbot của gói khác.

## 4. Giải pháp
Thêm migration/model/seeder, API public và Admin bảo vệ bằng Sanctum + role, form validation, trang React quản trị và test SQLite.

## 5. Phương án khác
Không làm database/API riêng; dùng hợp đồng `/api/v1` chung và dữ liệu PostgreSQL cho cửa hàng/chatbot.

## 6. Tác động
Thêm schema, dependency Sanctum, route API và frontend `/admin`. Token thực tế được gói 02 cung cấp.

## 7. Rủi ro
Gói 02 chưa hoàn thành, nên demo Admin phụ thuộc token; rủi ro được giảm bằng test bearer token và role middleware.

## 8. Kiểm chứng
Pint, feature test, React build, scripts/check và 25 case E2E không chạy ngoài phạm vi.

## 9. Human Review
Decision: Approved
Reviewer: Nguyễn Thanh Tâm
Review Date: 2026-12-27
Approval Source: "tôi là Nguyễn Thanh Tâm, làm phần 3 quản trị sản phẩm... hoàn thành phần 3"
Comments: Chỉ triển khai gói 03.
Scope of Rejection: Không triển khai chức năng của gói 02/04/05/06/01.

## 10. Next Action
Tiếp tục triển khai và cập nhật trạng thái theo bằng chứng kiểm chứng.
