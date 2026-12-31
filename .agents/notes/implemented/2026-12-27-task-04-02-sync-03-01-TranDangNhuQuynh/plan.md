# Implementation Plan: Task 04.02 · Đồng bộ storefront cũ với Task 03.01

ID: 2026-12-27-task-04-02-sync-03-01-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-27-task-04-02-sync-03-01-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Tiếp tục Task 04.02 trên `NguyenThanhTam`, giữ UI storefront cũ, đồng bộ mock và API adapter với categories/products seed của Task 03.

## Task Board
- Task 04.02 (FE), dependency 04.01 và 03.01: route/layout/mock và điều hướng list/detail không cần API.
- Task 03.01 xác nhận schema; nhánh `NguyenThanhTam` hiện có migration, seeder, API và UI Admin của gói 03.

## In Scope
- `frontend/src/main.jsx`: giữ UI cũ, adapter cho seed/API.
- `frontend/src/data/mockProducts.js`: mock schema chính xác từ `DatabaseSeeder.php`.
- Khôi phục `StorefrontLayout.jsx` về file đã có trong workspace trước lượt UI mới.
- Chỉ xóa các file UI mới được lượt trước thêm (`components/common/*`, `Header.jsx`, `Footer.jsx`, `navigation.js`); giữ file cũ khác.
- Proposal/plan/status cho follow-up.

## Out of Scope
- Sửa backend/API/migration/seeder hoặc thiết kế mới cho storefront/Admin.
- Thêm tính năng mới ngoài đồng bộ dữ liệu hiện có.
- Commit/push/merge.

## Các bước
1. Checkout `NguyenThanhTam` tracking `origin/NguyenThanhTam` và giữ file untracked hiện có.
2. Dùng storefront cũ, bỏ lớp UI mới trong scope.
3. Mirror 5 categories/24 products từ seeder trong mock exact schema.
4. Dùng adapter chung cho mock/API; giữ interaction và appearance cũ.
5. Build, validate data, review và cập nhật status.

## Validation
- Kiểm mock keys, 5 categories và 24 records đối chiếu seed.
- `pnpm build` trong `frontend/`.
- Kiểm API/route nếu server sẵn có, gate/notes-index, `git diff --check`.

## Dữ liệu / API / cấu hình
Không đổi backend; dùng API GET `/api/v1/products?per_page=100` và local mock mirror seeder hiện có.

## Rollback
Khôi phục các thay đổi frontend của proposal này; giữ nguyên các file/note untracked đã có trước task và trạng thái Git không commit.
