# BUG-TAM-009: Admin edits dropped category-specific specifications

ID: BUG-TAM-009
Status: fixed
Severity: medium
Area: frontend/src/main.jsx, app-web/app/Http/Requests/ProductRequest.php
Reported: 2026-12-30
Related: 2026-12-27-product-admin-nguyenthanhtam
Duplicate of: none

## Triệu chứng
Lưu một sản phẩm giày hoặc phụ kiện trong Admin có thể xóa các thông số đặc thù như chất liệu/đế, vì form chỉ hiển thị nhóm thông số vợt.

## Tái hiện
Tạo sản phẩm có `specs.upper` và `specs.sole`, mở sửa trong Admin, rồi lưu các trường còn lại.

## Nguyên nhân
Form chỉ gửi bốn thông số vợt; validation API cũng chỉ giữ các khóa đó, làm mất dữ liệu JSONB ngoài danh sách.

## Cách sửa / Lý do không sửa
Form giữ và gửi lại các khóa không hiển thị; API validate giá trị chuỗi của các khóa specs tổng quát và vẫn áp dụng giới hạn chặt hơn cho các trường đã biết.

## Kiểm chứng
Feature test cập nhật sản phẩm giày xác nhận `upper` và `sole` còn nguyên sau khi sửa.
