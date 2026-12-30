# BUG-TAM-007: Cart integration ignored product discounts and categories

ID: BUG-TAM-007
Status: fixed
Severity: medium
Area: app-web/app/Http/Controllers/CartController.php, app-web/app/Http/Controllers/OrderController.php
Reported: 2026-12-30
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Khi dùng dữ liệu Task 03, giỏ hàng có thể trả về danh mục rỗng và tính giá theo giá niêm yết thay vì giá khuyến mãi; đơn hàng tiếp tục giữ sai đơn giá.

## Tái hiện
Thêm sản phẩm có `category_id`, `price=2290000` và `discount_price=1890000` vào giỏ; API giỏ trả về danh mục cũ/giá 2.290.000 thay vì danh mục mới/giá 1.890.000.

## Nguyên nhân
API giỏ được viết theo cột chuỗi `products.category` và giá duy nhất `products.price`, trước khi hợp đồng Task 03 bổ sung quan hệ danh mục và `discount_price`.

## Cách sửa / Lý do không sửa
Tải quan hệ danh mục và trả tên danh mục; dùng giá bán hiệu lực cho tổng giỏ và snapshot đơn hàng.

## Kiểm chứng
Kiểm thử API xác nhận danh mục, đơn giá khuyến mãi và tổng tiền đúng trong giỏ và đơn hàng.
