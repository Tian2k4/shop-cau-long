# Implementation Plan: Giao diện web theo bản phác 04.01

ID: 2026-12-21-storefront-web-preview-agent
Proposal: .agents/notes/proposed/2026-12-21-storefront-web-preview-agent.md
Owner: Chưa phân công

## Mục tiêu
React hiển thị danh sách và chi tiết sản phẩm mẫu ở desktop/mobile theo bản phác.

## In Scope
- `frontend/src/main.jsx`: giao diện, dữ liệu mẫu, tương tác xem/lọc và giữ trang kết nối.
- `frontend/src/styles.css`: giao diện responsive và biến màu theo quy chuẩn.

## Out of Scope
- API sản phẩm, dữ liệu PostgreSQL thật, xác thực, giỏ hàng và thanh toán.

## Các bước
1. Tạo trang danh sách và thẻ sản phẩm với hình minh họa local.
2. Tạo trang chi tiết và trạng thái tồn kho, bộ lọc responsive.
3. Giữ kiểm kết nối ở `/status`, build và kiểm giao diện.

## Validation
- `vite build`, kiểm trang bằng trình duyệt và notes-index.

## Dữ liệu / API / cấu hình
Không thay API hay cấu hình; dữ liệu mẫu chỉ ở frontend.

## Rollback
Hoàn tác riêng hai file frontend và ghi chú task này, giữ bản phác 04.01.
