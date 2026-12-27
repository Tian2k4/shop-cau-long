# Implementation Plan: Task 04.02 · Chuẩn hóa cửa hàng React và dữ liệu mock

ID: 2026-12-27-task-04-02-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-27-task-04-02-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Hoàn thiện UI storefront 04.02 theo chỉ thị 27/12: CSS chuẩn, common UI primitives, mock schema PostgreSQL đủ danh mục/sản phẩm, Header/Footer và list/detail routes.

## Task Board
- Task 04.02 (FE), dependency 04.01 và 03.01: route, bố cục chung, mock theo API; nghiệm thu điều hướng danh sách/chi tiết chưa cần API thật.
- Người dùng nêu thêm grid responsive và ảnh fallback trực tiếp; đây là phần giao nhau với Task 04.03, nhưng không triển khai các phần khác của task đó như tìm kiếm/lọc hoặc API.

## In Scope
- `frontend/src/styles.css`, `main.jsx`: token, layout, entry/routes.
- `frontend/src/components/common/`: 7 primitive UI components.
- `frontend/src/components/`: Header/Footer/layout đang dùng.
- `frontend/src/pages/ProductPages.jsx`: danh sách grid và chi tiết sản phẩm.
- `frontend/src/data/mockProducts.js`: categories/products schema mock.
- Asset placeholder trong `frontend/public/` nếu cần.

## Out of Scope
- Laravel, API, migration/seed PostgreSQL, authentication/cart/order/payment/email/chatbot.
- Tìm kiếm/lọc và các đầu việc 04.03 không được chỉ thị trực tiếp.
- Thêm package/dependency và tác vụ Git ghi.

## Các bước
1. Kiểm gate proposal và đọc toàn bộ nguồn liên quan.
2. Chuẩn hóa token/style responsive và dùng chung component API.
3. Mở rộng dữ liệu mock đủ 12–16 record, category groups, stock 0, specs vợt.
4. Nối entry point và pathname routes; hiển thị product grid, detail và fallback ảnh.
5. Chạy build cùng các kiểm tra note/route phù hợp; review scope và cập nhật status.

## Validation
- `pnpm build` tại `frontend/`.
- `scripts/notes-index.ps1 -Gate 2026-12-27-task-04-02-TranDangNhuQuynh` và `-Check`.
- Kiểm tra cấu trúc mock và các route bằng code/dev server; viewport 360px nếu browser khả dụng.
- `git diff --check`.

## Dữ liệu / API / cấu hình
Chỉ mock data client-side; không API, migration, secret hoặc cấu hình môi trường.

## Rollback
Khôi phục có chọn lọc các file `frontend/src/` đã sửa/thêm theo proposal này; không xóa asset/note hoặc thay đổi workspace trước đó ngoài phạm vi.
