# Implementation Plan: Task 04.07 · Nối nút thêm giỏ với API Gói 05

ID: 2027-01-02-task-04-07-cart-api-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2027-01-02-task-04-07-cart-api-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Nút thêm giỏ trên card và product detail dùng API cart Gói 05; chưa đăng nhập thì chuyển login và quay lại trang hiện tại.

## Task Board
- Workbook local `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 10: Task 04.07; phụ thuộc 04.04, 05.03; nghiệm thu sản phẩm/số lượng chính xác trong cart và login khi chưa xác thực.
- Live Google Sheet không truy cập được trong phiên; không xác nhận nội dung/status mới ngoài workbook local.
- Route/controller 05.03 hiện diện trong workspace; route POST `/api/cart/items` yêu cầu Sanctum, payload `product_id`, `quantity`.

## In Scope
- `frontend/src/main.jsx`: xác thực trước khi thêm, gửi POST API, xử lý lỗi, cập nhật cart từ response, preserve current URL khi login.
- `frontend/src/task05/Task05Pages.jsx`: cho active cart route ẩn nhãn demo khi dữ liệu đã nối API; default demo preview giữ nguyên.

## Out of Scope
- Backend/API/schema, checkout/order/payment và OAuth/email thật.
- Tự gửi lại thao tác add sau khi login; người dùng quay lại và bấm thêm lần nữa.

## Các bước
1. Kiểm proposal Approved qua notes gate.
2. Thay demo fallback bằng login redirect hoặc POST `/api/cart/items` với product ID và quantity.
3. Truyền cart response vào state và đánh dấu CartPage là live.
4. Chạy Vite build, notes consistency và project review.

## Validation
- `node ./frontend/node_modules/vite/bin/vite.js build frontend`.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Gate 2027-01-02-task-04-07-cart-api-TranDangNhuQuynh`.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check`.
- Static review endpoint, payload, auth redirect, error path và cart render.

## Dữ liệu / API / cấu hình
POST `/api/cart/items`, Bearer token qua `apiRequest`, body `{ product_id: number, quantity: number }`. Dùng response `{ items, total_amount }` hiện có. Không thêm cấu hình.

## Rollback
Hoàn tác riêng `addToCart` và prop hiển thị live trên CartPage; giữ API, auth, task06 và thay đổi merge khác.
