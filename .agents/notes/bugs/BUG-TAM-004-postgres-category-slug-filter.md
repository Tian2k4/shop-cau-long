# BUG-TAM-004: PostgreSQL category slug filter returned 500

ID: BUG-TAM-004
Status: fixed
Severity: medium
Area: app-web/app/Http/Controllers/ProductController.php
Reported: 2026-12-27
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Lọc sản phẩm bằng slug danh mục trả HTTP 500 trên PostgreSQL; test SQLite không tái hiện.

## Tái hiện
Gọi `GET /api/v1/products?category=vot-cau-long&per_page=1` trên API kết nối PostgreSQL.

## Nguyên nhân
Query so sánh cột integer `categories.id` với mọi giá trị `category`, kể cả slug chữ. PostgreSQL từ chối ép slug sang integer.

## Cách sửa / Lý do không sửa
Luôn so sánh category với slug; chỉ thêm điều kiện ID khi giá trị query là số.

## Kiểm chứng
PASS: Sau sửa, request trên PostgreSQL trả HTTP 200; `ProductApiTest` kiểm tra lọc slug trên SQLite.
