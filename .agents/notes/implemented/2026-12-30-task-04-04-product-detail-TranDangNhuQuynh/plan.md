# Implementation Plan: Task 04.04 · Trang chi tiết sản phẩm

ID: 2026-12-30-task-04-04-product-detail-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-30-task-04-04-product-detail-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Mở chi tiết sản phẩm theo ID qua `/products/{id}`, hiển thị thông số JSONB và khóa nút thêm giỏ khi hết hàng.

## Task Board
- Workbook `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 7: Task 04.04 (FE), phụ thuộc 04.02; nghiệm thu mở được sản phẩm theo ID và nút thêm giỏ disabled khi hết hàng; ghi chú hiển thị thông số JSONB vợt.

## In Scope
- `frontend/src/main.jsx`: giữ ID, route detail, tìm sản phẩm theo ID/slug/query cũ và render JSONB specs.
- `frontend/src/styles.css`: chỉ nếu cần để route/detail hiện có đáp ứng rõ nội dung nghiệm thu.

## Out of Scope
- Nối giỏ hàng thật/API (Task 04.07), API/backend/DB, auth, checkout và thay đổi layout tổng thể.

## Các bước
1. Chuẩn hóa route ID và tương thích query/slug đang dùng.
2. Điều hướng từ product card tới `/products/{id}` và render đúng sản phẩm khi truy cập trực tiếp.
3. Kiểm tra thông số JSONB, giá/tồn kho và disabled state khi hết hàng.
4. Build frontend, kiểm tra notes và review diff.

## Validation
- `pnpm build` trong `frontend/`.
- Browser smoke check route ID, specs và hết hàng khi runtime phù hợp.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.

## Dữ liệu / API / cấu hình
Không đổi. Dữ liệu active storefront tiếp tục dùng mock fallback và shape API hiện có.

## Rollback
Hoàn tác có chọn lọc thay đổi trong `frontend/src/main.jsx` (và CSS nếu có); giữ nguyên thay đổi trước đó.
