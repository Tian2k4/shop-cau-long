# Implementation Plan: Task 06.01 · Hợp đồng thanh toán và email

ID: 2026-12-30-task-06-01-payment-contract-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-01-payment-contract-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Chốt dữ liệu đơn hàng, tiền VND, trạng thái, Stripe test và Mailtrap sandbox để các task thanh toán/email tiếp theo có hợp đồng dùng chung.

## Task Board
- Workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, sheet `06 Thanh toán và Email`, task 06.01. Tiêu chí nhìn thấy trong sheet: có đơn mẫu và biến môi trường cần dùng, không đưa khóa lên Git; phối hợp với 05.01.
- Owner theo phân công trong AGENTS.md: Nguyễn Hữu Thanh Tùng.

## In Scope
- `docs/06-01-payment-integration-contract.md`: hợp đồng dữ liệu, trạng thái, luồng xác nhận và cấu hình test.
- Proposal, plan và status cho task 06.01.

## Out of Scope
- Stripe SDK, Checkout Session, webhook endpoint, payment migration/model và email mailable.
- Cấu hình secret local, tạo tài khoản, gửi email thật hoặc thanh toán.
- Thực hiện task 06.02 trở đi.

## Các bước
1. Đối chiếu sheet 06.01 với Order model, migration, controller và API hiện có.
2. Ghi hợp đồng mẫu đơn, tiền VND, trạng thái, môi trường test và điểm nối cho task tiếp.
3. Review tài liệu và kiểm tra consistency của note.

## Validation
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.
- Đọc lại hợp đồng để chắc chắn không chứa secret và không mô tả task sau như đã hoàn thành.

## Dữ liệu / API / cấu hình
Không đổi runtime. Tài liệu xác định biến môi trường dự kiến: `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CURRENCY`, cùng `MAIL_*` hiện có.

## Rollback
Xóa có chọn lọc tài liệu hợp đồng và thư mục note task 06.01 nếu cần; không tác động code hoặc dữ liệu runtime.
