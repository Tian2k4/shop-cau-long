# Implementation Plan: Task 06.05 · Email xác nhận thanh toán

ID: 2026-12-30-task-06-05-payment-confirmation-email-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-05-payment-confirmation-email-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Gửi email Mailtrap một lần khi đơn lần đầu chuyển sang `paid`.

## Task Board
- Sheet `06 Thanh toán và Email`: task 06.05; email lỗi không làm webhook thất bại.
- Phụ thuộc payment state backend và cấu hình SMTP sandbox.

## In Scope
- Mailable/email view cho mã đơn, sản phẩm, số lượng, tổng tiền.
- Chỉ gửi trên lần đầu chuyển paid, sau transaction.
- Catch SMTP error và log an toàn.

## Validation
- PHP lint/Pint, notes gate/check.
- PHPUnit/Mailtrap sandbox delivery: NOT_RUN.
