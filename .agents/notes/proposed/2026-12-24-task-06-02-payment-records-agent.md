# Proposal: Lưu dấu Stripe webhook cho task 06.02

## Metadata
ID: 2026-12-24-task-06-02-payment-records-agent
Author: agent
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-24
Status: approved
Area: app-web/database/migrations, docs/06-01-payment-integration-contract.md
Architecture Impact: Bảng Stripe webhook event và các cột lưu payment/order của 06.02
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 06.02 cần lưu giao dịch/trạng thái và dấu gửi email, đồng thời có unique `event_id` để chống xử lý webhook lặp. Hiện repo chưa có bảng `orders` hoặc migration nghiệp vụ.

## 2. Hiện trạng
Workbook yêu cầu bảng `stripe_webhook_events(event_id unique, event_type, processed_at)` và `orders.email_sent_at`. Tab CSDL & API Contract còn yêu cầu bảng `payments` gắn `order_id`, Stripe session/payment intent, amount, status và `email_sent_at`. Chưa có migration orders để tạo quan hệ khóa ngoại an toàn.

## 3. Mục tiêu và phạm vi
Tạo migrations webhook event và payments độc lập, chạy được trước khi orders có mặt. Chuẩn bị `payments.email_sent_at`; hoàn tất FK và `orders.email_sent_at` khi task 05 tạo bảng.

## 4. Giải pháp
Tạo `stripe_webhook_events` với `event_id` unique và metadata xử lý; tạo `payments` với `order_id` dạng indexed ID chưa có FK, Stripe IDs, amount/currency/status và `email_sent_at`. Thêm FK và marker trên orders sau khi migration task 05 có mặt.

## 5. Phương án khác
Không tạo FK hoặc migration conditional/no-op trước khi `orders` tồn tại; no-op có thể được đánh dấu chạy và không tự áp dụng lại sau đó.

## 6. Tác động
Hai migrations mới; không đổi runtime ứng dụng. Bảng payments có liên kết order_id dạng cột/index, FK còn chờ schema task 05.

## 7. Rủi ro
`payments.order_id` chưa được DB ràng buộc FK và `orders.email_sent_at` chưa tồn tại; task 06.02 chưa thể completed tới khi có schema orders của 05.

## 8. Kiểm chứng
Chạy project check và migration/test liên quan nếu PHP/database có sẵn; kiểm tra notes consistency và diff whitespace.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-24
Approval Source: Người dùng yêu cầu “làm tiếp task 06.02” sau khi đã giao task 06.01.
Comments: Triển khai task trong phạm vi độc lập; giữ quan hệ payment/order an toàn khi schema 05 chưa tồn tại.
Scope of Rejection: -

## 10. Next Action
Tạo `stripe_webhook_events` và `payments`; hoàn thiện FK và `orders.email_sent_at` khi migration orders của 05 có mặt.
