# BUG-TAM-008: Inactive products remained purchasable

ID: BUG-TAM-008
Status: fixed
Severity: medium
Area: app-web/app/Http/Controllers/CartController.php, app-web/app/Http/Controllers/OrderController.php
Reported: 2026-12-30
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Sản phẩm được Admin ẩn khỏi cửa hàng vẫn có thể được thêm vào giỏ hoặc đặt hàng nếu người dùng gọi API trực tiếp, hoặc nếu sản phẩm bị ẩn sau khi đã nằm trong giỏ.

## Tái hiện
Tạo sản phẩm đang bán, thêm vào giỏ, chuyển `is_active` thành `false`, rồi gọi lại API thêm/cập nhật giỏ hoặc tạo đơn.

## Nguyên nhân
Các API giỏ hàng và đơn hàng chỉ kiểm tra tồn kho, chưa kiểm tra trạng thái `is_active` mới của sản phẩm.

## Cách sửa / Lý do không sửa
Từ chối thêm/cập nhật giỏ và tạo đơn nếu sản phẩm không còn hoạt động.

## Kiểm chứng
Kiểm thử Feature xác nhận các thao tác thêm, cập nhật giỏ và đặt hàng trả `422` cho sản phẩm đã ẩn.
