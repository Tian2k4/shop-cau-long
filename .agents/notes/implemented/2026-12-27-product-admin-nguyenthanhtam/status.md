# Implementation Status: Quản trị danh mục và sản phẩm

ID: 2026-12-27-product-admin-nguyenthanhtam
Task IDs: 03.01–03.08
Status: blocked
Git: pushed
Owner: Nguyễn Thanh Tâm
Last Updated: 2026-12-31

## Completed
- Đọc sheet `03 Quản trị sản phẩm` trực tiếp từ workbook `.xlsm`; không chạy macro.
- Tích hợp migration/model, seeder 24 sản phẩm, API public và API CRUD Admin.
- Nối cửa hàng với API sản phẩm/danh mục; giữ nguyên đăng nhập, giỏ hàng và đơn hàng đã có trên `main`.
- Thay nhập Bearer Token thủ công ở Admin bằng token của phiên đăng nhập hiện tại.
- Cập nhật test cho danh mục, tìm/lọc, CRUD, quyền, seeder lặp lại và regression PATCH giá.
- Giữ lại các thông số JSONB đặc thù theo danh mục khi sửa sản phẩm trong Admin.
- Bổ sung ví dụ request/response tại `docs/product-api.md`.
- Thêm migration tương thích giữa schema Task 03 cũ và schema auth/sản phẩm hiện có trên `main`.
- Thêm migration regression test để xác nhận role Admin được giữ và token cũ bị thay thế an toàn.

## In Progress
- Đã review, kiểm chứng, commit và push nhánh Task 03; PR được người dùng duyệt nhưng chưa thể gửi.

## Blocked
- Chưa xác nhận migration trên PostgreSQL; chỉ chạy kiểm thử SQLite in-memory để tránh dùng DB local/dùng chung.
- Chưa có phiên GitHub đã đăng nhập để gửi PR; trình duyệt hiện vẫn ở trang đăng nhập Google. Không xử lý credential.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Đọc workbook Task 03 | PASS | Đã đọc sheet `03 Quản trị sản phẩm`, 03.01–03.08; không thực thi macro. |
| Product API và migration regression | PASS | `php artisan test --filter='ProductApiTest|LegacyAuthMigrationCompatibilityTest'`: 15 tests, 67 assertions. |
| PHP Pint | PASS | `php vendor/bin/pint --test` trên các file PHP Task 03 đã sửa. |
| React build | PASS | `pnpm build` trong `frontend/`. |
| `scripts/check.ps1` | PASS | 37 tests, 178 assertions; dùng `APP_KEY` test-only trong tiến trình, không đọc/sửa `.env`. |
| Notes index | PASS | `scripts/notes-index.ps1 -Check`: 16 proposals, 7 bugs. |
| Postman collection JSON | PASS | Parse thành công bằng `ConvertFrom-Json`. |
| PostgreSQL migration smoke | NOT_RUN | Không chạy trên DB local/dùng chung; test mặc định dùng SQLite. |
| Pull Request | NOT_RUN | Chưa mở vì chưa xác nhận được phiên GitHub đã đăng nhập; người dùng đã duyệt tạo PR, không merge. |

## Deviations From Plan
- `main` đã có auth/Sanctum, bảng `products` cơ sở và giỏ/đơn. Tích hợp bằng cách tái sử dụng các phần đó, không mang lại auth middleware, token migration hoặc sản phẩm mock cũ từ nhánh Task 03.
- Migration sản phẩm bổ sung `category_id`, giá khuyến mãi, ảnh, specs JSONB và trạng thái vào bảng hiện có thay vì tạo bảng `products` lần hai.
- Dữ liệu Task 03 cũ có migration role/token riêng. Migration tương thích đổi tên role cũ để giữ phân quyền, sau đó dùng auth migration trên `main`; các token cũ bị vô hiệu hóa và cần đăng nhập lại.
- `category_id` nullable ở DB để giữ tương thích bản ghi legacy; API CRUD vẫn bắt buộc danh mục.
- Admin chỉ chỉnh một số trường thông số phổ biến; form và API giữ các khóa JSONB khác theo danh mục thay vì xóa chúng.

## Next Actions
- Sau khi có phiên GitHub đã đăng nhập, tạo PR vào `main`; không merge.
