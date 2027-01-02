# Implementation Plan: Task 06.02 · Lưu payment và webhook event

ID: 2026-12-30-task-06-02-payment-records-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-02-payment-records-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Lưu payment attempt gắn được với order, giữ Stripe identifiers/status và bảo đảm event ID webhook có unique constraint.

## Task Board
- Workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, sheet `06 Thanh toán và Email`, task 06.02.
- Yêu cầu: lưu mã giao dịch, trạng thái và dấu gửi email; phụ thuộc 06.01 và 01.02; nghiệm thu có thể đối chiếu lượt payment với đơn và có dữ liệu chống xử lý lặp.
- Ghi chú kỹ thuật: bảng `stripe_webhook_events` với unique `event_id` và `email_sent_at` trên `orders`.
- Sheet `CSDL & API Contract` liệt kê bảng `payments` có `email_sent_at` và `orders.paid_at`. Xem proposal marker Pending cho phần mâu thuẫn.
- Owner theo phân công trong AGENTS.md: Nguyễn Hữu Thanh Tùng.

## In Scope
- Migration thêm `orders.paid_at`, tạo `payments` và `stripe_webhook_events`.
- `Payment`, `StripeWebhookEvent` model và relationships trên model.
- Proposal, plan và status.

## Out of Scope
- Vị trí `email_sent_at` cho tới khi có quyết định theo proposal riêng.
- Tạo Checkout Session, webhook controller/verification, gửi email, Stripe SDK và API mới.
- Cập nhật trạng thái đơn từ webhook. Các hành vi đó thuộc task 06.03–06.06.

## Các bước
1. Đối chiếu schema với sheet CSDL/API và hợp đồng 06.01.
2. Thêm migration payment/webhook và `paid_at`.
3. Tạo Eloquent models, casts và relationships.
4. Kiểm tra PHP syntax, Pint và notes consistency; ghi blocker email marker.

## Validation
- `php -l` trên PHP files đã sửa.
- Pint `--test` trên PHP files đã sửa.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.
- PHPUnit chưa chạy theo hướng dẫn phiên hiện tại.

## Dữ liệu / API / cấu hình
Không đổi endpoint. Bảng payment lưu Stripe session ID, PaymentIntent ID, amount nguyên VND, currency và status. Webhook event lưu event ID duy nhất, type, order tham chiếu nullable và processed timestamp.

## Rollback
Migration `down()` xóa webhook events, payments và cột `orders.paid_at`; hoàn tác code model/relationship có chọn lọc. Không chạy rollback trên DB đã dùng chung nếu chưa xác định ảnh hưởng dữ liệu.
