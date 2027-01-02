# Implementation Plan: Task 04.06 · Tích hợp API đọc sản phẩm

ID: 2026-12-31-task-04-06-storefront-api-loading-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-31-task-04-06-storefront-api-loading-TranDangNhuQuynh.md
Related Proposals: .agents/notes/proposed/2026-12-31-task-04-06-api-route-contract-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Nối storefront React với API v1 của Gói 03 cho danh mục, danh sách sản phẩm có tìm kiếm/lọc/phân trang và chi tiết theo ID/slug; giữ loading/error/retry và không dùng mock thay dữ liệu thật.

## Task Board
- Workbook local `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 9: Task 04.06; phụ thuộc 04.03–04.05 và 03.03; nghiệm thu có sản phẩm từ PostgreSQL, loading và error. Không truy cập được Google Sheet live trong phiên, nên không xác nhận thay đổi/trạng thái mới ngoài bản local và chỉ thị trực tiếp hiện tại.
- Contract đã chốt: `/api/v1/categories`, `/api/v1/products`, `/api/v1/products/{id_or_slug}`. Danh sách nhận `q`, `category`, `min_price`, `max_price`, `sort`, `page`.

## In Scope
- `frontend/src/storefrontApi.js`: client API, serialize query, parse response/pagination và lỗi.
- `frontend/src/main.jsx`: gọi categories/list/detail; trạng thái loading/error/retry/404; đồng bộ filter và pagination.
- `frontend/src/styles.css`: hiển thị phân trang.
- Proposal và status của Task 04.06.

## Out of Scope
- Tạo endpoint/controller/seeder hoặc sửa schema thuộc Gói 03.
- Xác nhận dữ liệu PostgreSQL trước khi API 03.03 có trong workspace.

## Các bước
1. Chốt endpoint theo chỉ thị người dùng và cập nhật proposal Approved.
2. Nối GET categories, product list kèm query và product detail; không fallback sang mock.
3. Giữ loading, xử lý lỗi mạng/HTTP/payload/404 và retry.
4. Chạy Vite production build, notes gate/check và project review; ghi đúng kết quả vào status.

## Validation
- `node .\node_modules\vite\bin\vite.js build` trong `frontend/`.
- `pnpm build` trong `frontend/` nếu quyền truy cập pnpm store cho phép.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Gate 2026-12-31-task-04-06-api-route-contract-TranDangNhuQuynh`.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.
- Review static URL/query/error/retry/404 behavior; PostgreSQL acceptance chờ API 03.03.
- `git diff --check`.

## Dữ liệu / API / cấu hình
Dùng `/api/v1/categories`, `/api/v1/products`, `/api/v1/products/{id_or_slug}`. Query gồm `q`, `category`, `min_price`, `max_price`, `sort`, `page`; giữ `in_stock` filter hiện có. Min/max nhập theo nghìn đồng trên giao diện và đổi sang VND trong request. Không đổi DB hoặc biến môi trường.

## Rollback
Hoàn tác riêng API client, request states và pagination của Task 04.06; giữ các thay đổi Gói 04 khác.

