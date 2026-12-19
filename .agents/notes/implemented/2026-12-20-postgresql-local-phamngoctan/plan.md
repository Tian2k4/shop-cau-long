# Implementation Plan: Task 01.02 · PostgreSQL local

ID: 2026-12-20-postgresql-local-phamngoctan
Proposal: .agents/notes/proposed/2026-12-20-postgresql-local-phamngoctan.md
Owner: Phạm Ngọc Tân

## Mục tiêu
Laravel kết nối được PostgreSQL từ cấu hình mẫu, pgAdmin tùy chọn chạy local.

## In Scope
- .env.example, bootstrap tương thích SQLite cũ, Docker Compose và hướng dẫn.

## Out of Scope
- Thay .env thật, chọn mô hình AI, tạo bảng sản phẩm, làm task 01.03 trở đi.

## Các bước
1. Chuẩn hóa file mẫu và bind loopback.
2. Bổ sung pgAdmin tùy chọn.
3. Kiểm Compose tạm, HTTP Laravel và test hồi quy.

## Validation
- Laravel trả 200 với PostgreSQL từ Compose; pgAdmin có trang đăng nhập; không có secret staged.

## Dữ liệu / API / cấu hình
Giữ .env và APP_KEY thật, không tạo schema mới.

## Rollback
Hoàn tác cấu hình và tài liệu task 01.02; không xóa volume hoặc CSDL đang dùng.
