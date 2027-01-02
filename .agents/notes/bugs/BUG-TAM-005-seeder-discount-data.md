# BUG-TAM-005: Seed data had invalid promotional prices

ID: BUG-TAM-005
Status: fixed
Severity: medium
Area: app-web/database/seeders/DatabaseSeeder.php
Reported: 2026-12-27
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Tám sản phẩm mẫu có `discount_price` cao hơn `price`, trái với validation sản phẩm và khiến giá hiển thị không đúng. Chạy seeder lần hai còn cố tạo lại `test@example.com`.

## Tái hiện
Truy vấn PostgreSQL đếm sản phẩm có `discount_price > price` trả 8; bảng users đã có `test@example.com`.

## Nguyên nhân
Giá niêm yết và giá khuyến mãi bị đảo trong dữ liệu mẫu; seeder tạo Test User bằng `create()` không kiểm tra bản ghi hiện có.

## Cách sửa / Lý do không sửa
Đảo lại giá cho các sản phẩm khuyến mãi và chỉ tạo Test User khi email mẫu chưa tồn tại.

## Kiểm chứng
PASS: `ProductApiTest::test_database_seeder_is_repeatable_and_has_valid_discount_prices` chạy seeder hai lần, giữ đúng 1 user, 5 danh mục, 24 sản phẩm và không còn giá khuyến mãi vượt giá niêm yết.
