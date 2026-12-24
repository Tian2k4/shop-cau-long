# Proposal: Stripe Checkout test cho task 06.03

## Metadata
ID: 2026-12-24-task-06-03-stripe-checkout-agent
Author: agent
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-24
Status: approved
Area: app-web/app/Services, app-web/app/Http/Controllers/Api/V1, app-web/config, app-web/routes/api.php
Architecture Impact: API tạo Stripe Checkout Session dùng đơn mẫu local và config Stripe test
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 06.03 yêu cầu tạo Stripe Checkout test từ đơn pending, server xác định số tiền VND và trả URL Checkout. Backend order của task 05 chưa tồn tại; React hiện là mock UI.

## 2. Hiện trạng
Task 06.01 chốt fixture `DEMO-2026-001`, `pending_payment`, một item VND 1.250.000. Task 06.02 tạo bảng payments. Laravel có API health nhưng chưa có routes checkout, Stripe config hay service.

## 3. Mục tiêu và phạm vi
Thêm endpoint local demo tạo Checkout Session từ fixture server-side, lưu session vào payments và trả checkout URL. Chỉ chấp nhận secret test key.

## 4. Giải pháp
Dùng Laravel HTTP client gọi Stripe Checkout Sessions API qua TLS, form-encoded; tính tổng từ item fixture; gửi VND unit amount trực tiếp, metadata order code, success/cancel URL về frontend local. Bảo vệ route bằng environment local/testing và fixture cố định.

## 5. Phương án khác
Chưa tích hợp Stripe SDK để tránh thêm dependency cho endpoint HTTP hẹp; dùng Laravel HTTP client hiện có.

## 6. Tác động
Thêm controller/service/model/config/route và fixture local. Không dùng credential thật; không gọi API trong triển khai.

## 7. Rủi ro
Endpoint chỉ hoạt động sau khi migrations 06.02 được chạy và local có `sk_test_`. Khi 05 có order backend, cần thay fixture bằng dữ liệu server-side thật.

## 8. Kiểm chứng
Đọc route/controller/service, kiểm số tiền/tập dữ liệu server-side, notes consistency và `git diff --check`. PHP không có trong môi trường nên không thể chạy artisan.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-24
Approval Source: Người dùng yêu cầu “vậy làm tiếp task 06.03”.
Comments: Chỉ tạo Stripe test session từ fixture; không gửi request thật trong lúc triển khai.
Scope of Rejection: -

## 10. Next Action
Hoàn tất endpoint test local; tích hợp với order thật sau khi backend task 05 có schema/API.
