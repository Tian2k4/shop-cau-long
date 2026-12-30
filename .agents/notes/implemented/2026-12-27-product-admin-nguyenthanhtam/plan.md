# Implementation Plan: Quản trị danh mục và sản phẩm

ID: 2026-12-27-product-admin-nguyenthanhtam
Proposal: .agents/notes/proposed/2026-12-27-product-admin-nguyenthanhtam.md
Owner: Nguyễn Thanh Tâm

## Mục tiêu
Hoàn thành gói 03: migration dữ liệu, seeder, API đọc/sửa danh mục và sản phẩm, giao diện Admin React, validation và kiểm thử quyền.

## In Scope
- Migration `categories` và các trường sản phẩm; dùng role/Sanctum có sẵn trên `main`.
- Tương thích schema sản phẩm cũ của `main` và dữ liệu Task 03 đã chạy trước khi tích hợp.
- Model, controller và route `/api/v1/categories`, `/api/v1/products`, `/api/v1/admin/categories`, `/api/v1/admin/products`.
- Dữ liệu minh họa 20-30 sản phẩm cầu lông.
- Seeder chạy lặp an toàn và dữ liệu khuyến mãi nhất quán với validation/API.
- Giao diện React quản trị danh mục/sản phẩm, tìm/lọc, thông báo lỗi và xác nhận xóa.
- Feature test public API, validation, CRUD và kiểm tra quyền Admin.
- Tài liệu API request/response mẫu phục vụ bàn giao Task 03.08.

## Out of Scope
- Đăng ký/đăng nhập Google/Facebook của gói 02.
- Triển khai mới nghiệp vụ giỏ hàng/đơn hàng, thanh toán và email; chỉ cập nhật điểm nối giá, danh mục và trạng thái sản phẩm tại API giỏ/đơn đã có.
- Chatbot AI.

## Các bước
1. Tạo schema, model và seeder cho danh mục/sản phẩm.
2. Tích hợp middleware role hiện có trên `main`; không thêm lại migration user/token.
3. Cài public API đọc danh sách/chi tiết/tìm/lọc.
4. Cài CRUD Admin, validation ảnh, giá, tồn kho và khuyến mãi.
5. Nối giao diện Admin React và cập nhật cửa hàng dùng API thật.
6. Viết test và chạy lint/build/check phù hợp.
7. Ghi ví dụ API, request/response và ma trận kiểm chứng cho 03.08.

## Validation
- Migration + seeder trên SQLite test.
- `php artisan test --filter=Product`.
- `php artisan test --filter=CartAndOrder` cho giá khuyến mãi ở giỏ/đơn.
- Pint `--test` trên file PHP đã sửa.
- `pnpm build` trong `frontend/`.
- `scripts/check.ps1`.
- Kiểm tra ví dụ trong `docs/product-api.md` khớp route và response thực tế.
- Test seeder chạy hai lần, số bản ghi giữ nguyên và không có giá khuyến mãi cao hơn giá gốc.

## Dữ liệu / API / cấu hình
- PostgreSQL là DB chính; SQLite in-memory dùng cho test.
- `specs` là JSON và lưu kiểu JSONB trên PostgreSQL.
- Giữ nguyên API/auth/cart/order đã có trên `main`; cập nhật các điểm nối chỉ khi hợp đồng sản phẩm yêu cầu.
- Không commit `.env`, khóa, token hoặc thông tin thanh toán.

## Rollback
Hoàn tác migration mới, controller/model/route/frontend của task này bằng Git diff; không xóa dữ liệu local chưa được xác nhận.
