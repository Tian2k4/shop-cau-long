# Implementation Plan: Task 06.06 · Email xác nhận thanh toán

ID: 2026-12-30-task-06-06-mailtrap-confirmation-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-06-mailtrap-confirmation-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Ghi đúng mã task 06.06 cho email xác nhận qua Mailtrap sau khi đơn thanh toán thành công.

## Task Board
- Nguồn: workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, tab `06 Thanh toán và Email`, dòng 06.06.
- Tiêu chí: email chỉ gửi sau khi đơn đã thanh toán.

## In Scope
- Review `StripeWebhookService`, Mailable và email view hiện có.
- Cập nhật contract task mapping bị lệch mã.

## Out of Scope
- Gửi thư thật hoặc thêm cấu hình SMTP/credential.

## Các bước
1. Xác minh trigger email dựa trên chuyển trạng thái `paid` đầu tiên và có xử lý lỗi SMTP.
2. Ghi status bằng chứng và giới hạn kiểm thử sandbox.

## Validation
- Review code; ghi NOT_RUN cho Mailtrap sandbox nếu không có cấu hình được giao.
- Chạy `scripts/notes-index.ps1 -Check`.

## Dữ liệu / API / cấu hình
Không đổi schema, API hoặc cấu hình môi trường.

## Rollback
Hoàn tác riêng các note task 06.06 và sửa mapping trong contract nếu cần; không đụng implementation webhook đang dùng.
