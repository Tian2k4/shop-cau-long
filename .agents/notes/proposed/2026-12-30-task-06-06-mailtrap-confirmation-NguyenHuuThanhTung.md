# Proposal: Task 06.06 · Email xác nhận thanh toán

## Metadata
ID: 2026-12-30-task-06-06-mailtrap-confirmation-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: app-web Stripe webhook and Mailtrap confirmation
Architecture Impact: assigns the existing paid-order confirmation email flow to the correct workbook task 06.06
Overrides: none
Related Bugs: none

## 1. Vấn đề
Theo tab `06 Thanh toán và Email`, task 06.06 yêu cầu gửi email xác nhận qua Mailtrap sau khi đơn đã thanh toán. Notes cũ gắn email với task 06.05 do lệch số thứ tự trong workbook.

## 2. Hiện trạng
- `StripeWebhookService` gửi `OrderPaidConfirmation` chỉ khi order lần đầu chuyển sang `paid`.
- Lỗi SMTP được bắt và ghi log để không làm thất bại xử lý webhook.
- Mailpit/Mailtrap SMTP chỉ được gọi từ cấu hình Laravel; repository không chứa credential thật.

## 3. Mục tiêu và phạm vi
- Ghi nhận đúng task ID và kiểm tra email xác nhận sau thanh toán trong flow webhook hiện có.
- Không gửi email thật ngoài Mailtrap sandbox và không thêm credential vào repo.

## 4. Giải pháp
- Dùng webhook đã xác minh để chuyển trạng thái payment/order.
- Gửi Mailable sau transaction khi order vừa chuyển sang `paid`; bỏ qua webhook lặp hoặc trạng thái paid đã có.
- Bắt ngoại lệ SMTP và lưu log không có secret.

## 5. Phương án khác
- Gửi email dựa vào success redirect: không chọn vì redirect không phải bằng chứng thanh toán.

## 6. Tác động
- Không cần thay đổi API hoặc schema riêng cho task này; cập nhật contract để task 06.06 được ghi đúng.

## 7. Rủi ro
- Chưa có bằng chứng gửi vào Mailtrap sandbox của môi trường hiện tại; không ghi nhận nghiệm thu SMTP end-to-end khi chưa chạy.

## 8. Kiểm chứng
- Review code gửi email chỉ sau lần chuyển `paid` đầu tiên và được cô lập lỗi SMTP.
- Build frontend/kiểm tra notes có thể xác nhận tương thích repository, nhưng không thay cho gửi thư sandbox.

## 9. Human Review
Decision: Approved
Reviewer: Người dùng
Review Date: 2026-12-30
Approval Source: “đọc file excel và tiếp task 06.06 và 06.07 nhe”
Comments: Nguồn task là sheet `06 Thanh toán và Email`, dòng 06.06.
Scope of Rejection: -

## 10. Next Action
Đối chiếu và ghi trạng thái thực tế của luồng email Mailtrap task 06.06.
