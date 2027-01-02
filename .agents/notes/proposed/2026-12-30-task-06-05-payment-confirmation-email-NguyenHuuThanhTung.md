# Proposal: Task 06.05 · Email xác nhận thanh toán

## Metadata
ID: 2026-12-30-task-06-05-payment-confirmation-email-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: Mailtrap payment confirmation email
Architecture Impact: sends a confirmation after backend first marks an order paid
Overrides: none
Related Bugs: none

## 1. Vấn đề
Đơn đã thanh toán cần email xác nhận qua Mailtrap, chỉ gửi một lần và không làm webhook thất bại nếu SMTP lỗi.

## 2. Phạm vi
- Tạo Laravel Mailable và email view có mã đơn, item, quantity, giá và tổng tiền.
- Gửi sau khi order lần đầu chuyển sang `paid`, sau khi transaction commit.
- Bắt SMTP exception và log lỗi gọn; không đưa secret vào log.

## 3. Giải pháp
- Chỉ đánh dấu lần đầu chuyển order sang paid trong webhook state transition.
- Gửi qua `MAIL_MAILER=smtp` với cấu hình Mailtrap Email Sandbox từ môi trường.
- PHPUnit/Mailtrap send chưa chạy; không gửi thư thật trong kiểm tra này.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-30
Approval Source: “đọc file excel và làm tiếp 2 task 06.04 và task 06.05 nhe”
Comments: Đối chiếu sheet 06 trong workbook mở ở Google Sheets; task 06.05 yêu cầu gửi xác nhận qua Mailtrap một lần khi đơn paid, lỗi email không làm fail webhook.
Scope of Rejection: -
