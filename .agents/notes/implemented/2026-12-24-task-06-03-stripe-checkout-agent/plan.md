# Implementation Plan: Stripe Checkout test task 06.03

ID: 2026-12-24-task-06-03-stripe-checkout-agent
Proposal: .agents/notes/proposed/2026-12-24-task-06-03-stripe-checkout-agent.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Tạo endpoint local để đổi đơn demo pending thành Stripe Checkout Session và trả URL.

## In Scope
- API route/controller/service, Stripe config và order fixture local.
- Lưu Stripe session id/amount/status vào bảng payments của 06.02.
- Cập nhật hợp đồng tích hợp và notes.

## Out of Scope
- Gọi Stripe trong lúc triển khai, dùng key live, webhook xác nhận payment.
- Nối UI React hoặc thay fixture bằng order DB trước khi backend 05 tồn tại.

## Các bước
1. Thêm Stripe test config và fixture server-side cho order mẫu.
2. Tạo session qua Laravel HTTP client, tính tiền từ fixture và persist Payment.
3. Kiểm tra route, hợp đồng, notes và diff; ghi giới hạn runtime.

## Validation
- `scripts/notes-index.ps1 -Gate 2026-12-24-task-06-03-stripe-checkout-agent`.
- `scripts/notes-index.ps1 -Check`.
- `scripts/check.ps1` nếu PHP có sẵn.
- `git diff --check`.

## Dữ liệu / API / cấu hình
`POST /api/v1/orders/{orderCode}/stripe-checkout`, local/testing fixture only; response gồm `checkout_url`, `session_id`, `order_code`, `total_amount`, `currency`.

## Rollback
Gỡ route/controller/service/model/demo config mới và dòng Stripe config/FRONTEND_URL; giữ nguyên migrations task 06.02 và dữ liệu khác.
