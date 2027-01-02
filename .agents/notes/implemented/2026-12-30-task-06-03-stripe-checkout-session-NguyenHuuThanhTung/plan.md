# Implementation Plan: Task 06.03 · Tạo Stripe Checkout Session

ID: 2026-12-30-task-06-03-stripe-checkout-session-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-03-stripe-checkout-session-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Chủ đơn có thể yêu cầu backend tạo Stripe Checkout Session test từ order pending; amount được lấy và tính từ order items trong DB.

## Task Board
- Workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, sheet `06 Thanh toán và Email`, task 06.03.
- Yêu cầu: tạo phiên Stripe Checkout test từ đơn chờ thanh toán; phụ thuộc 06.01 và 06.02; nghiệm thu chuyển tới trang Stripe test với số tiền lấy từ order.
- Owner theo phân công trong AGENTS.md: Nguyễn Hữu Thanh Tùng.
- Task 06.02 đã có code schema độc lập cho `payments`; `email_sent_at` còn pending nhưng không được task 06.03 sử dụng.

## In Scope
- Route `POST /api/v1/orders/{order}/checkout-session` và controller.
- Stripe Checkout Session request qua Laravel HTTP client.
- Payment attempt persistence, Stripe session ID, config và `.env.example` placeholders.

## Out of Scope
- Webhook signature/processing và cập nhật paid/cancelled/failed từ Stripe.
- React redirect handler, trang kết quả 06.05 và luồng hoàn chỉnh 06.07.
- Gửi email, live Stripe mode, tạo tài khoản hoặc nhập credentials thật.

## Các bước
1. Xác thực order owner, pending state, item snapshot và amount consistency.
2. Tạo payment attempt pending, gửi Checkout Session request bằng test key, lưu session ID.
3. Trả Checkout URL, xử lý lỗi an toàn và không đánh dấu order paid.
4. Thêm config/placeholder môi trường và ghi API contract.
5. Chạy kiểm tra PHP/Pint/notes và review task.

## Validation
- `php -l` trên PHP files đã sửa/thêm.
- Pint `--test` trên PHP files đã sửa/thêm.
- `git diff --check`.
- `scripts/notes-index.ps1 -Gate 2026-12-30-task-06-03-stripe-checkout-session-NguyenHuuThanhTung` và `-Check`.
- Không gọi Stripe thật; PHPUnit chưa chạy nếu người dùng chưa yêu cầu.

## Dữ liệu / API / cấu hình
- Request không nhận amount/currency từ client.
- Response thành công gồm `payment_id`, `checkout_url`, `order_code`.
- `STRIPE_SECRET` phải là test key; `STRIPE_CURRENCY` mặc định `vnd`; frontend callback dùng `FRONTEND_URL`.

## Rollback
Xóa route/controller/service/config additions và hoàn tác chọn lọc `.env.example`/docs. Nếu migration task 06.02 đã chạy, không rollback schema khi chưa xác định dữ liệu payment.
