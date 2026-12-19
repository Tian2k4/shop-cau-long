# Implementation Plan: Bộ khung gói 01

ID: 2026-12-20-foundation-shop-agent
Proposal: .agents/notes/proposed/2026-12-20-foundation-shop-agent.md
Owner: Phạm Ngọc Tân

## Mục tiêu
React hiển thị kết nối Laravel và PostgreSQL thật.

## In Scope
- Frontend React, Laravel health API và cấu hình PostgreSQL local.

## Out of Scope
- Schema sản phẩm, OAuth, thanh toán và mô hình AI.

## Các bước
1. Thêm endpoint kiểm tra kết nối và test lỗi.
2. Thêm giao diện React độc lập, proxy và lockfile.
3. Kiểm tra end-to-end với PostgreSQL dùng riêng cho dự án.

## Validation
- PHPUnit, build React và HTTP qua proxy với DB đang chạy hoặc dừng.

## Dữ liệu / API / cấu hình
GET /api/health chỉ đọc và không chạy migration. .env hiện tại không đổi.

## Rollback
Hoàn tác riêng thay đổi gói 01; không xóa hoặc reset CSDL của nhóm.
