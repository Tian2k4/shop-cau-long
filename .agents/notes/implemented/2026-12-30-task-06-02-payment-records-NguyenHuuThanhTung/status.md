# Implementation Status: Task 06.02 · Lưu payment và webhook event

ID: 2026-12-30-task-06-02-payment-records-NguyenHuuThanhTung
Status: blocked
Git: not_requested
Owner: Nguyễn Hữu Thanh Tùng
Last Updated: 2026-12-30

## Completed
- Đọc lại task 06.02 trực tiếp trên workbook, gồm tiêu chí nghiệm thu, phụ thuộc và ghi chú kỹ thuật.
- Đối chiếu sheet CSDL & API Contract và thấy khác biệt về vị trí `email_sent_at`.
- Tạo proposal implementation cho phần độc lập với mâu thuẫn marker email.
- Tạo migration cho bảng `payments`, bảng `stripe_webhook_events` và trường `orders.paid_at`.
- Tạo `Payment`, `StripeWebhookEvent` và quan hệ tương ứng trên `Order`.
- Rà soát phạm vi code theo project-review skill, không thấy lỗi chặn trong phần đã triển khai.

## In Progress
- Không có phần code độc lập đang chờ.

## Blocked
- Chờ chọn `email_sent_at` trên `orders` (task note) hay `payments` (CSDL/API contract); proposal `2026-12-30-task-06-02-email-sent-marker-NguyenHuuThanhTung`.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| PHP syntax | PASS | `php -l` trên `Order.php`, `Payment.php`, `StripeWebhookEvent.php` và migration mới. |
| Pint | PASS | `vendor/bin/pint --test` trên bốn PHP file đã sửa/thêm. |
| PHPUnit | NOT_RUN | Chưa chạy test tự động trong lượt này. |
| Git whitespace | PASS | `git diff --check`. |
| Notes consistency | PASS | `scripts/notes-index.ps1 -Check`. |

## Deviations From Plan
- Chưa có.

## Decisions Made During Implementation
- Giữ nhiều payment attempts có thể gắn với một order.
- Stripe session ID và PaymentIntent ID duy nhất khi có giá trị.
- `stripe_webhook_events.event_id` có unique constraint; xác minh chữ ký và xử lý event thuộc 06.04.

## Next Actions
- Chờ người dùng chọn vị trí `email_sent_at` theo proposal marker.
- Sau lựa chọn, bổ sung cột, cập nhật schema note và chạy kiểm tra lại.
