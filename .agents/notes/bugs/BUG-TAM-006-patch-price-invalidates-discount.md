# BUG-TAM-006: PATCH price could invalidate an existing discount

ID: BUG-TAM-006
Status: fixed
Severity: medium
Area: app-web/app/Http/Requests/ProductRequest.php
Reported: 2026-12-30
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
PATCH chỉ giảm giá niêm yết xuống thấp hơn giá khuyến mãi hiện có vẫn trả thành công, để lại bản ghi có giá khuyến mãi không hợp lệ.

## Tái hiện
Sản phẩm hiện có `price=2290000`, `discount_price=1890000`; gửi `PATCH` chỉ có `{"price":1500000}`.

## Nguyên nhân
Rule kiểm tra `discount_price` chỉ chạy so sánh khi payload gửi trường giá khuyến mãi; cập nhật riêng giá niêm yết không xét giá khuyến mãi đã lưu.

## Cách sửa / Lý do không sửa
Kiểm tra tổ hợp giá cuối cùng sau validation PATCH: dùng giá trong request nếu được gửi, nếu thiếu thì dùng giá hiện có; từ chối nếu giá khuyến mãi cuối cùng cao hơn giá niêm yết.

## Kiểm chứng
Kiểm thử regression xác nhận PATCH bị từ chối và dữ liệu cũ không bị thay đổi.
