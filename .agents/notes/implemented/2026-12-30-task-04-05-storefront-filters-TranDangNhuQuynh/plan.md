# Implementation Plan: Task 04.05 · Tìm kiếm và bộ lọc cửa hàng

ID: 2026-12-30-task-04-05-storefront-filters-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-30-task-04-05-storefront-filters-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Đồng bộ tìm kiếm và bộ lọc storefront với query params, giữ được cấu hình khi reload hoặc mở/đóng chi tiết sản phẩm.

## Task Board
- Workbook `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 8: Task 04.05 (FE), phụ thuộc 04.03; nghiệm thu thay đổi bộ lọc đúng, có clear và Empty State; ghi chú đồng bộ filter lên URL query params.

## In Scope
- `frontend/src/main.jsx`: parse/validate query params, khởi tạo và serialize filter state, giữ query khi điều hướng detail/back.

## Out of Scope
- API/backend/DB filter, pagination, task 04.06+ và thay đổi layout lớn.

## Các bước
1. Parse query keys cho tìm kiếm, danh mục, giá min/max, còn hàng và sort.
2. Khởi tạo filter state từ URL; serialize state khác mặc định khi người dùng thay đổi.
3. Giữ query khi vào detail/quay lại; kiểm tra nút reset và Empty State hiện có.
4. Build frontend, notes checks và review diff.

## Validation
- `pnpm build` trong `frontend/`.
- Static review luồng parse, serialize, reset, Empty State và detail/back; không ghi browser test PASS nếu chưa chạy.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Gate 2026-12-30-task-04-05-storefront-filters-TranDangNhuQuynh`.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.
- `git diff --check`.

## Dữ liệu / API / cấu hình
Không đổi. Query filter áp dụng trên danh sách mock/API hiện được load bởi storefront.

## Rollback
Hoàn tác có chọn lọc thay đổi Task 04.05 trong `frontend/src/main.jsx`; giữ lại thay đổi Task 04.04.
