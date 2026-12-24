# Implementation Plan: Lưu dấu giao dịch task 06.02

ID: 2026-12-24-task-06-02-payment-records-agent
Proposal: .agents/notes/proposed/2026-12-24-task-06-02-payment-records-agent.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Lưu Stripe webhook event duy nhất và dữ liệu phiên thanh toán/trạng thái/email marker trong schema gói 06.

## In Scope
- `app-web/database/migrations`: tạo bảng `stripe_webhook_events` và `payments` độc lập.
- `.agents/notes`: ghi proposal, plan/status và phụ thuộc còn lại.

## Out of Scope
- FK từ `payments.order_id` tới orders và `orders.email_sent_at` trước khi bảng orders của gói 05 tồn tại.
- Webhook handler, Stripe SDK, email hoặc trạng thái runtime.

## Các bước
1. Đọc workbook task 06.02 và migration/schema hiện tại.
2. Tạo migration unique event ID và metadata event.
3. Kiểm tra project/notes; review thay đổi và ghi phần bị chặn bởi schema orders.

## Validation
- `scripts/notes-index.ps1 -Check`.
- `scripts/check.ps1` nếu PHP khả dụng.
- `git diff --check`.

## Dữ liệu / API / cấu hình
Tạo `stripe_webhook_events` (event_id unique) và `payments` (order_id indexed, Stripe IDs, amount, currency, status, email_sent_at). FK và marker trên orders chờ migration task 05.

## Rollback
Rollback migration mới bằng down migration; không xóa dữ liệu/migration của thành viên khác.
