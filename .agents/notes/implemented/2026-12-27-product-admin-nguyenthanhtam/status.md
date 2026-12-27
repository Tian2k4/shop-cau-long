# Implementation Status: Quản trị danh mục và sản phẩm

ID: 2026-12-27-product-admin-nguyenthanhtam
Status: blocked
Git: committed
Owner: Nguyễn Thanh Tâm
Last Updated: 2026-12-27

## Completed
- Đọc yêu cầu Task 03, hợp đồng API và trạng thái bộ khung hiện tại.
- Ghi plan/status cho phạm vi triển khai gói 03.
- Tạo migration categories/products, role người dùng và personal access tokens.
- Thêm model/category/product, seeder 24 sản phẩm, API public và API Admin Sanctum.
- Thêm giao diện React `/admin` quản lý danh mục/sản phẩm và nối cửa hàng với API công khai.
- Viết tài liệu API request/response cho Task 03.08 tại `docs/product-api.md`.
- Viết test public/filter/detail, CRUD, validation và phân quyền; sửa lọc `min_price` theo giá bán thực tế.
- Sửa PATCH validation để đổi riêng giá khuyến mãi so sánh với giá niêm yết hiện tại.
- Sửa lọc slug danh mục bị HTTP 500 trên PostgreSQL; ghi nhận tại `BUG-TAM-004`.
- Làm seeder chạy lặp an toàn, sửa 8 giá khuyến mãi mẫu và nạp lại dữ liệu PostgreSQL local.

## In Progress
- Không còn phần độc lập với gói 02 đang triển khai.

## Blocked
- Chờ gói 02 cung cấp luồng đăng nhập/token thực tế để kiểm thử Admin end-to-end.
- Workbook chưa phân biệt rõ URL ảnh với upload file; hiện API nhận URL HTTP/HTTPS, không nhận file upload.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Đọc scope/link | PASS | Workbook Task 03 đã được tải và phân tích. |
| API tests | PASS | `php artisan test --filter=ProductApiTest`: 11 tests, 45 assertions. |
| PHP format | PASS | Pint `--test` trên `ProductController.php`, `ProductRequest.php`, `DatabaseSeeder.php`, `ProductApiTest.php`. |
| React build | PASS | `pnpm build` tạo dist thành công. |
| Cửa hàng dùng dữ liệu API | PASS | Browser local hiển thị 24 sản phẩm sau khi cập nhật dependency `products` của `useMemo`. |
| Repo check | PASS | `scripts/check.ps1`: 18 PHPUnit tests, 64 assertions. |
| Notes | PASS | `notes-index.ps1 -Check`: 8 proposal, 5 bugs. |
| PostgreSQL migration | PASS | `php artisan migrate --force`: products, role và personal access tokens đều chạy xong. |
| PostgreSQL category filter | PASS | `GET /api/v1/products?category=vot-cau-long&per_page=1`: HTTP 200, 8 matching products. |
| PostgreSQL seed data | PASS | `php artisan db:seed --force`: 5 danh mục, 24 sản phẩm, 0 giá khuyến mãi cao hơn giá niêm yết; 1 Test User. |
| Product API price | PASS | `GET /api/v1/products/aero-88`: giá niêm yết 2.290.000, giá bán 1.890.000 VND. |
| API examples | PASS | Đã đối chiếu endpoint, query parameters và response envelope trong `docs/product-api.md` với routes/controllers. |

## Deviations From Plan
- Sau review, API PATCH được giữ hỗ trợ cập nhật một phần và xóa danh mục bị chặn khi còn sản phẩm.
- Migration `specs` dùng JSONB để tương thích với GIN index PostgreSQL; bug ghi tại `BUG-TAM-001`.
- Bổ sung `products` vào dependency của `useMemo` để cửa hàng chuyển từ dữ liệu mẫu sang 24 kết quả API; bug ghi tại `BUG-TAM-002`.
- Điều chỉnh so sánh khoảng giá theo giá bán thực tế và category slug theo kiểu dữ liệu PostgreSQL; sửa validation PATCH và ghi tại `BUG-TAM-003` / `BUG-TAM-004`.

## Decisions Made During Implementation
- Không ghi đè phần gói 02; quyền Admin được chuẩn bị bằng middleware role và Sanctum để gói 02 nối sau.

## Next Actions
- Gói 02 nối bearer token thực tế để demo `/admin`.
- Xác nhận với nhóm yêu cầu ảnh là URL hay cần upload file trước khi mở rộng phạm vi.
