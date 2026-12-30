# Proposal: Task 04.03 · Lưới và thẻ sản phẩm

## Metadata
ID: 2026-12-30-task-04-03-product-card-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-30
Status: approved
Area: frontend/src (Gói 04 · Task 04.03)
Architecture Impact: React storefront product card, image rendering and responsive grid; no API or database change
Overrides: none
Related Bugs: BUG-TAM-005 (discount data invariant noted in existing Task 04.02 status)

## 1. Vấn đề
Task 04.03 cần thẻ sản phẩm dùng được ảnh từ dữ liệu và thể hiện rõ trạng thái hết hàng/khuyến mãi. Storefront hiện tại có lưới responsive và hình vector minh họa, nhưng chưa dùng `thumbnail_url`; thẻ hết hàng chỉ có dòng tồn kho và nút disabled, chưa có badge riêng.

## 2. Nguồn và hiện trạng
- Người dùng giao trực tiếp: “làm tôi task 4.03”.
- Đã đọc read-only `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 6. Task 04.03 (FE), phụ thuộc 04.02; nghiệm thu: tên, ảnh, giá và hết hàng hiển thị rõ desktop/mobile; ảnh cùng tỷ lệ, badge hết hàng/khuyến mãi, responsive 360px/desktop.
- `frontend/src/main.jsx` đã có `ProductArt`, `ProductCard` và lưới 4 cột, 2 cột dưới 1100px, 1 cột dưới 560px. `ProductArt` hiện luôn render vector, không xét `thumbnail_url`.
- Adapter chỉ coi `discount_price` là khuyến mãi hợp lệ khi lớn hơn 0 và nhỏ hơn giá thường. Một số mock record vẫn phản chiếu giá chưa hợp lệ; ba record trong mock Gói 04 được dùng làm ví dụ sale hợp lệ, không sửa seed Gói 03.

## 3. Phạm vi
- Dùng `thumbnail_url` nếu ảnh tải được; giữ hình vector hiện có làm fallback khi URL rỗng hoặc ảnh lỗi.
- Giữ vùng ảnh cùng tỷ lệ trên card, bố cục lưới 4/2/1 cột và không làm tràn ngang ở mobile.
- Hiển thị badge Hết hàng khi `stock === 0`; hiển thị badge Khuyến mãi khi giá giảm hợp lệ.
- Không sửa API, schema, seeder hoặc dữ liệu giá thuộc Task 03; không làm tìm kiếm/lọc hoặc task khác của Gói 04.

## 4. Giải pháp
Sửa `ProductArt` để dùng ảnh remote/local từ `thumbnail_url` và fallback sang vector đã có khi ảnh không tải được. Đặt ảnh trong khung có aspect ratio hiện hữu, dùng `object-fit: contain`. Sửa badge ở `ProductCard` để tính từ trạng thái tồn kho và giá giảm hợp lệ, cho phép cả hai badge cùng xuất hiện mà không đổi hành vi giỏ hàng.

## 5. Kiểm chứng
- Build frontend.
- Review điều kiện badge, xử lý lỗi ảnh, tỷ lệ vùng ảnh và breakpoint grid trong code.
- Kiểm tra notes index. Không ghi kiểm tra trình duyệt là PASS nếu chưa chạy được.

## 6. Rủi ro
Mock Gói 04 có ba giá giảm hợp lệ để kiểm tra badge và giá gạch ngang. Các record khác có giá giảm không hợp lệ vẫn bị adapter ẩn giá sale; seed Gói 03 không nằm trong phạm vi.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-30
Approval Source: “làm tôi task 4.03”
Comments: Chỉ thị trực tiếp cho phép triển khai Task 04.03; tiêu chí đối chiếu từ workbook hiện có trong workspace.
Scope of Rejection: -

## 10. Next Action
Triển khai component thẻ/ảnh và cập nhật plan/status theo kết quả kiểm chứng.
