# Implementation Plan: Task 06.07 · Nối đơn thật với thanh toán

ID: 2026-12-30-task-06-07-real-order-payment-flow-NguyenHuuThanhTung
Proposal: .agents/notes/proposed/2026-12-30-task-06-07-real-order-payment-flow-NguyenHuuThanhTung.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Nối các trang task 05 với order thật từ Laravel, Stripe Checkout test và trạng thái đơn được đồng bộ sau redirect.

## Task Board
- Nguồn: workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, tab `06 Thanh toán và Email`, dòng 06.07.
- Tiêu chí: giỏ → tạo đơn → thanh toán test → lịch sử cập nhật → nhận email.
- API: cart/order task 05, Checkout Session task 06.03, webhook task 06.04, result task 06.05 và email task 06.06.

## In Scope
- React task 05 cart/order pages và state mapping trong `frontend/src/main.jsx`.
- Payment task labels trong contract `docs/06-01-payment-integration-contract.md`.

## Out of Scope
- Schema/payment webhook/mail transport mới.
- Stripe/Mailtrap credentials hoặc thanh toán/email thật.

## Các bước
1. Bỏ dữ liệu khởi tạo demo khỏi cart/order flow.
2. Giữ lịch sử và chi tiết lấy từ API Laravel đã xác thực.
3. Gọi Checkout Session API từ đơn pending và chuyển hướng theo `checkout_url`.
4. Chạy frontend build, notes checks và review thay đổi.

## Validation
- `corepack pnpm build --configLoader runner` từ `frontend/`.
- `scripts/notes-index.ps1 -Check`.
- Không chạy Stripe E2E nếu chưa có test environment được giao.

## Dữ liệu / API / cấu hình
Không đổi contract API; dùng `POST /api/v1/orders/{order}/checkout-session`.

## Rollback
Hoàn tác riêng thay đổi React và note task 06.07, giữ các thay đổi task khác.
