# Proposal: Task 06.02 · Lưu payment và webhook event

## Metadata
ID: 2026-12-30-task-06-02-payment-records-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: app-web payment persistence
Architecture Impact: adds payment persistence and webhook event idempotency using the shared CSDL/API contract
Overrides: none
Related Bugs: none

## 1. Vấn đề
Backend hiện tạo order `pending` nhưng chưa có bảng lưu lần thanh toán, Stripe identifiers hoặc webhook events. Task 06.02 yêu cầu lưu transaction/status/transaction ID và dữ liệu chống xử lý webhook lặp.

## 2. Hiện trạng
- `Order` lưu `total_amount` VND và status `pending`, `paid`, `cancelled`, `failed`.
- Sheet `CSDL & API Contract` chỉ định bảng `payments` với `order_id`, `stripe_session_id` unique, `stripe_payment_intent_id`, `amount`, `status`, `email_sent_at`; orders có `paid_at`.
- Task 06.02 ghi bảng `stripe_webhook_events` với `event_id` unique và `email_sent_at` trên `orders`.
- Proposal `2026-12-30-task-06-02-email-sent-marker-NguyenHuuThanhTung` đang Pending vì vị trí `email_sent_at` mâu thuẫn.

## 3. Mục tiêu và phạm vi
- Triển khai phần độc lập với vị trí email marker: payment records, unique Stripe identifiers, unique webhook event IDs, timestamp `orders.paid_at` và Eloquent relationships.
- Tạm hoãn duy nhất vị trí `email_sent_at` đến khi người dùng chốt mâu thuẫn trong workbook.

## 4. Giải pháp
- Tạo bảng `payments` theo CSDL contract, thêm `currency` mặc định `vnd` để bảo toàn quy ước của task 06.01. Cho phép nhiều payment attempts trên một order; mỗi Stripe session/payment intent chỉ thuộc tối đa một payment.
- Tạo bảng `stripe_webhook_events` với unique `event_id`, `event_type`, nullable `order_id` và nullable `processed_at`.
- Thêm `orders.paid_at` để ghi thời điểm thanh toán được webhook xác nhận.
- Tạo Eloquent models và quan hệ để task 06.03/06.04 có thể dùng. Không thêm Stripe SDK hay endpoint trong task CSDL 06.02.
- Không thêm `email_sent_at` cho đến khi proposal marker được quyết định.

## 5. Phương án khác
- Dùng một `stripe_payment_intent_id` trên orders: loại vì không lưu lịch sử nhiều payment attempt/session.
- Ghi toàn bộ payload webhook: không chọn vì không cần cho chống lặp và payload có thể chứa dữ liệu ngoài phạm vi; lưu event ID/type và trạng thái xử lý là đủ cho task này.

## 6. Tác động
- Một migration bổ sung `paid_at`, `payments` và `stripe_webhook_events`.
- Thêm `Payment` và `StripeWebhookEvent` model cùng các relationship.
- Không thay API runtime, dependency, email behavior hoặc dữ liệu hiện có.

## 7. Rủi ro
- Ranh giới `email_sent_at` chưa thống nhất. Migration hiện tại không tự quyết định phần đó; task 06.02 chưa thể hoàn thành cho tới khi marker được chốt và bổ sung.
- Unique event ID chỉ ngăn ghi event trùng. Task 06.04 vẫn phải verify chữ ký và xử lý transaction idempotently.

## 8. Kiểm chứng
- Kiểm tra PHP syntax, Pint trên file PHP đã sửa và consistency của note.
- Không chạy tích hợp Stripe vì task 06.03/06.04 chưa làm và chưa có test credentials.

## 9. Human Review
Decision: Approved
Reviewer: Người dùng
Review Date: 2026-12-30
Approval Source: “xem và làm tiếp task 06.02”
Comments: Triển khai phần lưu payment và webhook độc lập; marker email còn pending theo proposal riêng.
Scope of Rejection: -

## 10. Next Action
Tạo migration/model/relationships cho payment và webhook event. Sau khi người dùng chọn vị trí email marker, bổ sung cột đó và hoàn tất task 06.02.
