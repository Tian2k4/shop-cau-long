# Proposal: Task 06.03 · Tạo Stripe Checkout Session

## Metadata
ID: 2026-12-30-task-06-03-stripe-checkout-session-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: app-web checkout API and Stripe configuration
Architecture Impact: adds a server-side Stripe Checkout Session endpoint using payment schema from Task 06.02
Overrides: none
Related Bugs: none

## 1. Vấn đề
Order hiện được tạo ở trạng thái `pending`, nhưng backend chưa có API tạo Stripe Checkout Session từ order. Frontend không được quyền gửi số tiền tính phí; server cần dựng Stripe line items từ snapshot dữ liệu trong DB.

## 2. Hiện trạng
- `OrderController` tạo tổng tiền từ giá sản phẩm ở server và order items snapshot.
- Task 06.01 chốt VND nguyên đơn vị, metadata order tối thiểu và yêu cầu redirect không xác nhận `paid`.
- Phần độc lập của task 06.02 đã thêm model/migration `payments` và `stripe_webhook_events`; vị trí `email_sent_at` đang chờ nhóm chốt và không tham gia tạo Checkout Session.
- Laravel HTTP client có sẵn trong framework; chưa có Stripe SDK hoặc cấu hình Stripe.
- `config/app.php` đã có `frontend_url` lấy từ `FRONTEND_URL`.

## 3. Mục tiêu và phạm vi
- Tạo endpoint xác thực cho chủ đơn, chỉ nhận order đang `pending`.
- Tạo payment attempt, gọi Stripe Checkout Sessions API bằng secret test key và lưu Stripe session ID.
- Trả URL Checkout cho client, dùng amount/order item snapshot từ DB và VND zero-decimal.
- Chưa triển khai webhook, trang kết quả, gửi email hoặc tích hợp frontend.

## 4. Giải pháp
- Thêm `POST /api/v1/orders/{order}/checkout-session` dưới `auth:sanctum`.
- Dùng `Illuminate\Support\Facades\Http` gửi form-encoded request qua HTTPS tới Stripe API, dùng Basic Auth với `STRIPE_SECRET` và `Idempotency-Key` theo payment record.
- Từ item snapshot dựng `line_items[price_data]` với `currency=vnd`, `unit_amount=unit_price`, `quantity`. Kiểm tra tổng khớp `orders.total_amount`.
- Tạo `payments` record pending trước request; khi API thành công lưu `stripe_session_id`, khi lỗi đánh dấu attempt failed và trả lỗi chung không lộ credential.
- Dùng `client_reference_id`, Session metadata và PaymentIntent metadata gồm order ID/order code.
- Dùng `FRONTEND_URL` cho success/cancel URL `/payment/result`; để task 06.05 tạo trang và đọc trạng thái backend.
- Bắt buộc `STRIPE_SECRET` bắt đầu bằng `sk_test_`; không gọi live mode.

## 5. Phương án khác
- Dùng Stripe SDK: không chọn vì Laravel HTTP client đã có, scope chỉ cần tạo một Checkout Session và không cần thêm dependency.
- Nhận amount từ frontend: loại vì client có thể sửa số tiền.
- Gọi Stripe từ React bằng secret key: loại vì làm lộ secret.

## 6. Tác động
- Thêm `CheckoutController`, `StripeCheckoutSessionService`, route, cấu hình services và biến mẫu trong `.env.example`.
- Không đổi frontend, migration, payment/webhook handling hoặc dependency.
- Stripe credentials thật chỉ được cấu hình riêng trong `.env` bởi chủ sở hữu môi trường; không thêm vào repo.

## 7. Rủi ro
- Chưa có Stripe test credentials; không thể xác minh request đầu cuối hoặc khả năng tài khoản present VND. Key test prefix sẽ được bắt buộc trong code.
- Migrations task 06.02 chưa chạy trên DB; endpoint cần bảng `payments` sau khi môi trường áp dụng migration.
- API Stripe thành công nhưng việc lưu session ID lỗi có thể để lại session chưa được client nhận; payment row được tạo trước để có record đối chiếu và idempotency key ổn định theo payment.

## 8. Kiểm chứng
- Kiểm PHP syntax và Pint cho file thay đổi.
- Kiểm notes consistency và review route authorization, amount source, test-key enforcement, error handling và không lộ secret.
- Không gọi Stripe thật. PHPUnit chưa được yêu cầu trong phiên này.

## 9. Human Review
Decision: Approved
Reviewer: Người dùng
Review Date: 2026-12-30
Approval Source: “xem và làm tiếp task 06.03”
Comments: Chỉ tạo Checkout Session phía server theo task 06.03; task 06.04 xử lý webhook và task 06.05 xây trang kết quả.
Scope of Rejection: -

## 10. Next Action
Thêm route, server-side Stripe request, lưu payment/session ID và cấu hình môi trường mẫu.
