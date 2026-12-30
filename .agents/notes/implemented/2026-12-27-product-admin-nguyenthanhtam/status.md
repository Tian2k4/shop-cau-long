# Implementation Status: Quản trị danh mục và sản phẩm

ID: 2026-12-27-product-admin-nguyenthanhtam
Status: validation
Git: local_only
Owner: Nguyễn Thanh Tâm
Last Updated: 2026-12-30

## Completed
- Đọc sheet `03 Quản trị sản phẩm` trực tiếp từ workbook `.xlsm`; không chạy macro.
- Tích hợp migration/model, seeder 24 sản phẩm, API public và API CRUD Admin.
- Nối cửa hàng với API sản phẩm/danh mục; giữ nguyên đăng nhập, giỏ hàng và đơn hàng đã có trên `main`.
- Thay nhập Bearer Token thủ công ở Admin bằng token của phiên đăng nhập hiện tại.
- Cập nhật test cho danh mục, tìm/lọc, CRUD, quyền, seeder lặp lại và regression PATCH giá.
- Đồng bộ giỏ/đơn với danh mục và giá khuyến mãi của hợp đồng Task 03.
- Chặn thêm/cập nhật giỏ và đặt hàng với sản phẩm đã bị Admin ẩn; có regression test.
- Giữ lại các thông số JSONB đặc thù theo danh mục khi sửa sản phẩm trong Admin.
- Bổ sung ví dụ request/response tại `docs/product-api.md`.
- Thêm migration tương thích giữa schema Task 03 cũ và schema auth/sản phẩm hiện có trên `main`.
- Thêm migration regression test để xác nhận role Admin được giữ và token cũ bị thay thế an toàn.

## In Progress
- Rà soát diff cuối và chuẩn bị commit/push/PR cho nhánh Task 03; không merge.

## Blocked
- Chưa xác nhận migration trên PostgreSQL; chỉ chạy kiểm thử SQLite in-memory để tránh dùng DB local/dùng chung.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Đọc workbook Task 03 | PASS | Đã đọc sheet `03 Quản trị sản phẩm`, 03.01–03.08; không thực thi macro. |
| Product API, cart/order và migration regression | PASS | `php artisan test --filter='ProductApiTest\|CartAndOrderTest\|LegacyAuthMigrationCompatibilityTest'`: 19 tests, 99 assertions. |
| PHP Pint | PASS | `php vendor/bin/pint --test` trên các file PHP Task 03 đã sửa. |
| React build | PASS | `pnpm build` trong `frontend/`. |
| `scripts/check.ps1` | PASS | 39 tests, 189 assertions; dùng `APP_KEY` test-only trong tiến trình, không đọc/sửa `.env`. |
| Notes index | PASS | `scripts/notes-index.ps1 -Check`: 16 proposals, 9 bugs. |
| Postman collection JSON | PASS | Parse thành công bằng `ConvertFrom-Json`. |
| PostgreSQL migration smoke | NOT_RUN | Không chạy trên DB local/dùng chung; test mặc định dùng SQLite. |
| Pull Request | NOT_RUN | Chưa commit/push; không merge vào `main`. |

## Deviations From Plan
- `main` đã có auth/Sanctum, bảng `products` cơ sở và giỏ/đơn. Tích hợp bằng cách tái sử dụng các phần đó, không mang lại auth middleware, token migration hoặc sản phẩm mock cũ từ nhánh Task 03.
- Migration sản phẩm bổ sung `category_id`, giá khuyến mãi, ảnh, specs JSONB và trạng thái vào bảng hiện có thay vì tạo bảng `products` lần hai.
- Dữ liệu Task 03 cũ có migration role/token riêng. Migration tương thích đổi tên role cũ để giữ phân quyền, sau đó dùng auth migration trên `main`; các token cũ bị vô hiệu hóa và cần đăng nhập lại.
- `category_id` nullable ở DB để giữ tương thích bản ghi legacy; API CRUD vẫn bắt buộc danh mục.
- Chỉ cập nhật điểm nối giỏ/đơn hiện có để dùng giá/category và từ chối sản phẩm đã ẩn; không thêm workflow giỏ/đơn mới.
- Admin chỉ chỉnh một số trường thông số phổ biến; form và API giữ các khóa JSONB khác theo danh mục thay vì xóa chúng.

## Next Actions
- Hoàn tất project review trên diff Task 03.
- Commit và push nhánh cá nhân; mở PR vào `main` theo template, không merge.
