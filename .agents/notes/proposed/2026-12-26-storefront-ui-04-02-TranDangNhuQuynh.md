# Proposal: Task 04.02 · Nền tảng UI cửa hàng và dữ liệu giả

## Metadata
ID: 2026-12-26-storefront-ui-04-02-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-26
Status: approved
Area: frontend/src (Gói 04 · Task 04.02)
Architecture Impact: React storefront UI routes and mock product data matching the supplied PostgreSQL schema; no backend/API/database change
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 04.02 cần tách nền tảng UI cửa hàng khỏi bản xem trước hiện có: route danh sách/chi tiết, Header/Footer dùng chung, component UI cơ sở và dữ liệu giả có hình dạng khớp schema sản phẩm đã chốt. Hiện giao diện và dữ liệu minh họa nằm chung trong `main.jsx`, chưa có route `/products`, `/products/:id` hay module mock theo schema.

## 2. Hiện trạng
- `frontend/src/` ban đầu có `main.jsx` và `styles.css`; `main.jsx` chứa preview cửa hàng, data tĩnh chưa khớp schema mới, điều hướng nội bộ qua query `?product=` và trang `/status`.
- `styles.css` chứa style storefront và đã khôi phục khung nền tảng 44rem cho `.status-page`; storefront vẫn dùng container tối đa 1200px.
- `frontend/package.json` có React/React DOM và Vite, chưa có router hoặc thư viện component UI.
- Hợp đồng schema/API, quy chuẩn UI và phân công Task 04.02 được lấy từ yêu cầu trực tiếp của người dùng trong phiên này. Workbook không được dùng làm căn cứ thay thế nội dung chính thức người dùng cung cấp.
- Proposal kết hợp 04.02–04.03 `2026-12-26-storefront-ui-04-02-04-03-TranDangNhuQuynh.md` được giữ nguyên ở trạng thái chờ duyệt; proposal này chỉ ghi nguồn triển khai rõ ràng cho 04.02.

## 3. Mục tiêu và phạm vi
Task **04.02**, owner Trần Đặng Như Quỳnh, nhánh `TranDangNhuQuynh`:
- Có route `/products` và `/products/:id` bằng pathname, mở/refresh trực tiếp được trong dev server.
- Tạo bố cục Header/Footer dùng chung trên các trang sản phẩm.
- Tạo component dùng chung `Button`, `Input`, `Card`, `Badge`, `EmptyState`, `ErrorState`, `LoadingState`.
- Tạo `mockProducts` có `id`, `category_id`, `name`, `slug`, `price`, `discount_price`, `stock`, `thumbnail_url`, `specs`, `is_active`; có các nhóm vợt, giày, áo/quần/váy nam nữ, tất, cuốn cán, dây cước; bao gồm stock dương và stock 0.
- Áp dụng palette, font, cỡ chữ, spacing và radius trong quy chuẩn 04.02. Bảo toàn preview ở `/` và status check ở `/status`.

Task 04.03 (product card, lưới responsive 4/2/1, badge hết hàng/khuyến mãi, tỷ lệ ảnh và fallback) chưa nằm trong phạm vi thực hiện của proposal này. API thật, Laravel/schema/seed, authentication, cart/order/payment/email/chatbot cũng ngoài phạm vi.

## 4. Giải pháp
1. Thêm module `frontend/src/data/mockProducts.js` với ID mock ổn định, giá nguyên VND, stock nguyên không âm, `discount_price` nullable, `specs` object JSON-serializable và `is_active` boolean. Dùng `mockCategories` export cùng module để phân giải `category_id` theo các danh mục mock; biểu diễn giới tính/size/màu và thông số vợt trong `specs`.
2. Tạo các component UI độc lập, có semantic HTML, props cần thiết, nhãn input và action tùy chọn cho state.
3. Tạo `ProductListPage` và `ProductDetailPage`; trang list dùng danh sách liên kết cơ bản trong phạm vi 04.02, không dựng product card/grid của 04.03.
4. Tạo `StorefrontHeader`, `StorefrontFooter` và layout dùng chung cho hai route. Giữ `/` và `/status` hiện hành.
5. Dùng pathname và liên kết HTML chuẩn (Vite SPA fallback) để hỗ trợ `/products` và `/products/:id`; không thêm dependency router vì yêu cầu hiện tại không cần package mới.
6. CSS storefront dùng namespace `.shop-*`, palette theo yêu cầu; font Inter có `system-ui` dự phòng. Không thay selector nền tảng toàn cục hoặc làm đổi khung `/status`.

File dự kiến: sửa `frontend/src/main.jsx`, `frontend/src/styles.css`; tạo component/layout/page/data module trong `frontend/src/`; không tạo tài liệu mới trong `docs/` và không đổi dependency.

## 5. Phương án khác
- React Router: không chọn vì các route ít, link pathname chuẩn và Vite đã hỗ trợ SPA fallback trong môi trường dev; tránh dependency chưa cần thiết.
- Chuyển toàn bộ preview hiện tại vào các page mới: không chọn vì sẽ mở rộng scope và có thể làm mất giao diện `/` đã được duyệt trước; giữ nguyên route gốc.
- Dựng product card/grid ngay: không chọn vì thuộc Task 04.03 chưa được giao trong chỉ thị hiện tại.

## 6. Tác động
- Thay đổi React frontend và mock data; không gọi API sản phẩm hoặc DB thật.
- `price`/`discount_price` là số nguyên VND trong mock để biểu diễn bigint PostgreSQL; ID/category ID chỉ dùng nội bộ mock đến khi tích hợp API Gói 03.
- Route deep link được kiểm tra ở Vite dev; hosting production cần có SPA fallback riêng.
- Không sửa `.env`, backend hoặc database trong phạm vi Task 04.02.

## 7. Rủi ro
- ID danh mục và key chi tiết bên trong `specs` chưa được backend Gói 03 bàn giao; dùng mapping mock minh bạch và không coi là payload backend đã xác nhận.
- Giữ UI preview hiện tại đồng thời thêm layout mới có thể gây trùng style; dùng class prefix riêng và chỉ render layout mới tại `/products` routes.
- Không có router dependency nghĩa là điều hướng chuẩn tải lại SPA entry; Vite fallback phải được xác nhận bằng mở trực tiếp URL.

## 8. Kiểm chứng
- `pnpm build` thành công.
- Mở `/products`, mở một liên kết `/products/:id`, refresh trực tiếp trang chi tiết; xác nhận route không bị 404.
- `/` và `/status` còn được phục vụ; health API có thể unavailable nếu Laravel chưa chạy và phải ghi rõ.
- Mock record đủ schema, stock có số dương và 0, category mapping phủ nhóm được giao, `specs` là object và giá là số nguyên.
- Các component dùng chung export được; input có label; state components hiển thị semantic status/alert.
- Kiểm tra route mới không gây tràn ngang ở 360px; chưa yêu cầu nghiệm thu lưới sản phẩm của 04.03.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-26
Approval Source: “làm task 4.02”
Comments: Chấp thuận triển khai riêng Task 04.02. Task 04.03 vẫn ngoài phạm vi proposal này.
Scope of Rejection: -

## 10. Next Action
Đã có chỉ thị triển khai rõ ràng cho 04.02. Tạo plan/status, triển khai, build và review trước bàn giao local.
