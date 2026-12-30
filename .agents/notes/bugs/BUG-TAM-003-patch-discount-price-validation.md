# BUG-TAM-003: PATCH rejected valid discount price

ID: BUG-TAM-003
Status: fixed
Severity: medium
Area: app-web/app/Http/Requests/ProductRequest.php
Reported: 2026-12-27
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
PATCH chỉ đổi `discount_price` trả 422 kể cả khi giá khuyến mãi thấp hơn giá niêm yết hiện có. PATCH discount cao hơn giá niêm yết hiện tại cũng cần tiếp tục bị từ chối.

## Tái hiện
Tạo sản phẩm có `price=1890000`, gửi `PATCH /api/v1/admin/products/{id}` với `{"discount_price":1790000}`. Laravel rule `lte:price` không có giá `price` trong payload nên từ chối request.

## Nguyên nhân
Rule so sánh `discount_price` với trường `price` trong payload, không xét giá hiện tại của model khi PATCH một phần.

## Cách sửa / Lý do không sửa
So sánh với `price` trong request nếu có; nếu PATCH không gửi `price`, dùng giá hiện tại của sản phẩm.

## Kiểm chứng
PASS: `ProductApiTest::test_partial_product_update_compares_discount_to_existing_price` xác nhận giá khuyến mãi hợp lệ được cập nhật và giá cao hơn giá niêm yết bị từ chối.
