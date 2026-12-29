# Implementation Plan: Task 04.03 · Lưới và thẻ sản phẩm

ID: 2026-12-30-task-04-03-product-card-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-30-task-04-03-product-card-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Hiển thị ảnh sản phẩm với fallback local, badge hết hàng/khuyến mãi và lưới 4/2/1 cột trên storefront hiện tại.

## Task Board
- Workbook `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 6: Task 04.03 (FE), phụ thuộc 04.02; nghiệm thu tên, ảnh, giá và hết hàng rõ desktop/mobile, ảnh cùng tỷ lệ, badge hết hàng/khuyến mãi, responsive 360px/desktop.
- Owner theo AGENTS.md: Trần Đặng Như Quỳnh. Workbook hiện ghi trạng thái Chưa làm; trạng thái đó không thay cho kiểm chứng code local.

## In Scope
- `frontend/src/main.jsx`: ảnh trên `ProductArt` và badge trong `ProductCard`.
- `frontend/src/styles.css`: kiểu ảnh và badge scoped theo product card.

## Out of Scope
- Sửa API, schema, seeder hoặc dữ liệu Task 03.
- Các chức năng tìm/lọc, giỏ hàng thật, checkout và task Gói 04 sau 04.03.

## Các bước
1. Dùng `thumbnail_url`; fallback sang vector hiện tại nếu thiếu/lỗi ảnh.
2. Render badge hết hàng và khuyến mãi theo dữ liệu hợp lệ.
3. Giữ tỷ lệ ảnh và kiểm tra breakpoint 4/2/1 cột.
4. Build frontend, review thay đổi và cập nhật status.

## Validation
- `pnpm build` tại `frontend/`.
- Review CSS breakpoints, aspect ratio, fallback ảnh và điều kiện badge.
- `scripts/notes-index.ps1 -Check`.

## Dữ liệu / API / cấu hình
Không đổi. `discount_price` chỉ là giá khuyến mãi khi `0 < discount_price < price`.

## Rollback
Hoàn tác có chọn lọc các thay đổi trong `frontend/src/main.jsx` và `frontend/src/styles.css`; giữ nguyên thay đổi khác của workspace.
