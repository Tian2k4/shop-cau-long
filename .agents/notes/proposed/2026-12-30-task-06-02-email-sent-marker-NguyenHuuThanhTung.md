# Proposal: Task 06.02 · Vị trí đánh dấu email đã gửi

## Metadata
ID: 2026-12-30-task-06-02-email-sent-marker-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: proposed
Area: app-web payment schema
Architecture Impact: resolves email delivery marker location between the Task 06.02 sheet and CSDL & API Contract sheet
Overrides: none
Related Bugs: none

## 1. Vấn đề
Hai phần của workbook quy định vị trí khác nhau cho dấu email đã gửi. Sheet `06 Thanh toán và Email`, task 06.02, ghi kỹ thuật `email_sent_at` trên `orders`. Sheet `CSDL & API Contract` liệt kê `email_sent_at` trên `payments` và `paid_at` trên `orders`.

## 2. Hiện trạng
- Laravel `orders` hiện có `status`, `total_amount` và thông tin giao hàng, chưa có `paid_at` hoặc `email_sent_at`.
- Chưa có bảng `payments`.
- Task 06.02 yêu cầu lưu transaction/status/transaction ID, bảng `stripe_webhook_events` với `event_id` duy nhất và dấu email.
- Task 06.06 gửi email xác nhận cho đơn đã thanh toán. Email là hiệu ứng ở cấp đơn hàng, còn payment có thể có nhiều lần thử.

## 3. Mục tiêu và phạm vi
Chốt một vị trí chuẩn cho timestamp chống gửi email xác nhận trùng, đồng thời giữ trường thời điểm thanh toán riêng nếu hợp đồng cần.

## 4. Giải pháp
Chọn một trong hai phương án:

**A. Dấu email ở `orders`**
- Thêm `orders.paid_at` và `orders.email_sent_at`.
- Bảng `payments` chỉ lưu dữ liệu payment attempt và Stripe IDs.
- Phù hợp với ghi chú kỹ thuật của task 06.02 và email xác nhận ở cấp đơn.

**B. Dấu email ở `payments`**
- Thêm `orders.paid_at` và `payments.email_sent_at`.
- Dùng payment thành công làm nguồn chống gửi email lặp.
- Khớp bảng CSDL & API Contract, nhưng phải xác định email gắn với lần thanh toán nào nếu một đơn có nhiều attempt.

Đề xuất A vì email được gửi một lần theo đơn và task 06.02 nêu rõ cột trên `orders`. Khi webhook xác nhận thanh toán, cập nhật `paid_at`; task 06.06 chỉ gửi nếu `email_sent_at` còn null và ghi timestamp sau khi gửi thành công.

Các phần không phụ thuộc vị trí timestamp gồm payment attempt và bảng webhook event có thể triển khai sau khi thống nhất schema tổng thể.

## 5. Phương án khác
Thêm `email_sent_at` ở cả hai bảng tạo hai nguồn sự thật có thể lệch nhau, nên không đề xuất.

## 6. Tác động
Quyết định chọn một cột cho migration task 06.02 và là điều kiện cho logic email task 06.06. Không gửi email trong task này.

## 7. Rủi ro
Nếu bảng `payments` cho phép nhiều attempt trên một order, phương án B cần thêm quy tắc chọn attempt và xử lý retry. Phương án A giữ idempotency ở cấp email đơn hàng.

## 8. Kiểm chứng
- Đối chiếu schema migration với quyết định được chọn.
- Bảo đảm `stripe_webhook_events.event_id` có unique constraint.
- Bảo đảm task 06.06 có thể kiểm tra marker trước khi phát email.

## 9. Human Review
Decision: Pending
Reviewer: -
Review Date: -
Approval Source: -
Comments: Chọn A hoặc B trước khi tạo migration có marker email.
Scope of Rejection: -

## 10. Next Action
Chờ người dùng chọn vị trí `email_sent_at`; sau đó hoàn thiện proposal triển khai task 06.02 và migration.
