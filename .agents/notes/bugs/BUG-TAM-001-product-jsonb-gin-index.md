# BUG-TAM-001: PostgreSQL migration failed creating GIN index for specs

ID: BUG-TAM-001
Status: fixed
Severity: medium
Area: app-web/database/migrations/products
Reported: 2026-12-27
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Chạy `php artisan migrate` trên PostgreSQL lỗi `data type json has no default operator class for access method "gin"` khi tạo `products_specs_gin_idx`.

## Tái hiện
Tạo database PostgreSQL mới rồi chạy migration `2026_12_27_000002_create_products_table.php`.

## Nguyên nhân
Cột `specs` được tạo kiểu `json`, nhưng migration tạo GIN index yêu cầu kiểu PostgreSQL `jsonb`.

## Cách sửa / Lý do không sửa
Đổi column thành `$table->jsonb('specs')->nullable()`; giữ GIN index hiện tại.

## Kiểm chứng
PASS: `php artisan migrate --force` trên PostgreSQL local chạy xong migration products, role và personal access tokens.
PASS: `php artisan test --filter=ProductApiTest` (5 tests, 22 assertions).
PASS: Pint `--test` cho migration đã sửa.
