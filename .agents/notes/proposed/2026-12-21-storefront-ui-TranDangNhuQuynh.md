# Proposal: Nền tảng giao diện cửa hàng và dữ liệu sản phẩm giả

## Metadata
ID: 2026-12-21-storefront-ui-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-21
Status: proposed
Area: frontend/src (Gói 04 · Task 04.02–04.03)
Architecture Impact: React storefront routes and mock data aligned to the group's PostgreSQL product schema; no API or database changes in this proposal
Overrides: none
Related Bugs: none

## 1. Vấn đề
Frontend hiện chỉ có trang health check Laravel trong `frontend/src/main.jsx` và một số style nền trong `frontend/src/styles.css`. Chưa có component cửa hàng dùng chung hoặc dữ liệu sản phẩm giả để triển khai giao diện độc lập. Yêu cầu hiện tại tập trung Task 04.02 và 04.03, cần giữ nguyên khung nền tảng, responsive ở viewport 360px và mô phỏng đúng shape sản phẩm PostgreSQL đã nêu.

## 2. Hiện trạng
- `frontend/src/` hiện chỉ có `main.jsx` và `styles.css`; không có router, component UI, data module hoặc test frontend trong thư mục này.
- `main.jsx` là React health check gọi `GET /api/health`; route sản phẩm chưa tồn tại.
- `styles.css` đặt style global `main` ở max-width 44rem, các style còn lại là trang health check. Chưa có store-specific scope/container max-width 1200px.
- Dependency hiện có là React/React DOM và Vite; chưa có router hoặc thư viện UI.
- Theo AGENTS.md, Gói 04 “Giao diện cửa hàng” được giao Trần Đặng Như Quỳnh. Workbook phân công/tiêu chí chi tiết chưa đọc được trong phiên này; mã task 04.02 và 04.03, schema PostgreSQL cùng yêu cầu cụ thể trong proposal này lấy từ chỉ thị mới nhất của người dùng.
- Sau yêu cầu xóa thay đổi, các file `frontend/src/` đang ở trạng thái nền tảng ban đầu; không còn file component/mock của lần làm trước.

## 3. Mục tiêu và phạm vi
Tập trung hai task:
- **04.02 — Nền tảng UI cửa hàng:** khôi phục/giữ style nền tảng hiện có, không viết đè các selector global làm lệch khung; đặt toàn bộ cửa hàng trong container max-width 1200px căn giữa, không tràn ngang ở 360px. Tạo và dùng chung `Button`, `Input`, `Card`, `Badge`, `EmptyState`, `ErrorState`, `LoadingState`; tuân thủ màu `#116457`, `#12304A`, `#F2F7FA`, `#172E44`, font Inter và radius 8px/12px.
- **04.03 — Route và dữ liệu giả:** thêm route `/products` và `/products/:id`; tạo module `mockProducts.js` với các trường `id`, `category_id`, `name`, `slug`, `price`, `discount_price`, `stock`, `thumbnail_url`, `specs` tương thích kiểu dữ liệu PostgreSQL (trong đó `specs` là object JSONB). Có đủ vợt cầu lông, giày, áo/quần/váy nam nữ, tất, cuốn cán vợt, dây cước. Có ảnh fallback khi thumbnail URL bị lỗi.

Danh sách/chi tiết hiển thị dữ liệu giả và trạng thái loading/error/empty ở mức UI khi thích hợp. Không coi giá/tồn kho giả là dữ liệu kinh doanh thật.

Ngoài phạm vi: API/Laravel/schema/migration/seed, CRUD quản trị, authentication, giỏ hàng/đơn hàng, thanh toán/email, chatbot, ảnh bên thứ ba được tải vào repo và các task Gói 04 sau 04.03 trừ khi được giao riêng.

## 4. Giải pháp
1. Giữ các style nền tảng ở `styles.css` (font stack, màu nền/chữ, main 44rem và trạng thái health check) để trang khung hiện hành không bị ảnh hưởng. Bổ sung các selector riêng có tiền tố `.storefront`/`.storefront-*`, không ghi đè global `main`, `section`, `h1`, `button` hoặc `[role="status"]`. Root cửa hàng riêng có `width:100%`, `max-width:1200px`, `margin-inline:auto`, `min-width:0` và padding co giãn.
2. Tạo component UI trong `components/` hoặc module component gọn; API component hỗ trợ class/props cần thiết, semantic HTML, label cho input, focus-visible, disabled và action tùy chọn cho state. Dùng CSS variables cho palette/radius trong scope cửa hàng; Inter dùng local/system fallback nếu font không có sẵn, không bắt buộc tải font ngoài.
3. Dùng React Router nếu đã có trong lockfile hoặc bổ sung dependency sau khi được duyệt. Routes cụ thể: `/products` cho danh sách và `/products/:id` cho chi tiết. Không dùng hash route thay cho đường dẫn được yêu cầu. Nếu cần thêm package, cập nhật manifest/lockfile cùng nhau.
4. Tạo `frontend/src/data/mockProducts.js` (hoặc `frontend/src/mockProducts.js`, chốt một vị trí trước triển khai) xuất `mockProducts`. Mỗi record tuân schema nêu trên: `id` và `category_id` theo ID ổn định; `price`/`discount_price` dùng số tiền số học phù hợp đơn vị API thống nhất; `stock` số nguyên; `thumbnail_url` là đường dẫn asset cục bộ hoặc placeholder; `specs` object JSON-serializable. Danh mục/giới tính được biểu diễn trong `specs` hoặc category mapping rõ ràng, vì các cột đó không nằm trong schema được đưa ra.
5. Ảnh sản phẩm dùng asset local/placeholder ổn định. `<img>` đặt alt và `onError` chuyển sang fallback cục bộ; tránh vòng lặp bằng cách chỉ gán fallback nếu URL hiện tại chưa là fallback.
6. Giữ route/UI/data tách biệt vừa đủ; không gọi API sản phẩm hoặc DB thật trong scope này.

**File dự kiến**

Tạo:
- `frontend/src/components/Button.jsx`
- `frontend/src/components/Input.jsx`
- `frontend/src/components/Card.jsx`
- `frontend/src/components/Badge.jsx`
- `frontend/src/components/EmptyState.jsx`
- `frontend/src/components/ErrorState.jsx`
- `frontend/src/components/LoadingState.jsx`
- `frontend/src/data/mockProducts.js`
- `frontend/src/pages/ProductListPage.jsx`
- `frontend/src/pages/ProductDetailPage.jsx`
- `frontend/src/assets/product-placeholder.svg` (fallback local)
- `frontend/src/storefront.css` (style scoped, nếu không gộp phần scoped vào stylesheet riêng)
- `frontend/src/routes.jsx` (khai báo route nếu phù hợp với cấu trúc cuối)

Sửa:
- `frontend/src/main.jsx` — gắn router/root storefront, giữ health route/chức năng nền nếu cần tương thích bộ khung.
- `frontend/src/styles.css` — chỉ khôi phục/giữ style nền tảng và nạp style scoped; không xóa/ghi đè selector global hiện có.
- `frontend/package.json` và `frontend/pnpm-lock.yaml` — chỉ nếu cần dependency router chưa có.

Tên/vị trí có thể tinh chỉnh theo cấu trúc thực tế khi triển khai; mọi thay đổi sẽ tiếp tục nằm trong `frontend/src/` và cấu hình dependency tối thiểu liên quan.

## 5. Phương án khác
- Hash route: bị loại vì yêu cầu ghi rõ `/products` và `/products/:id`, vốn cần pathname route.
- Gọi API sản phẩm: chưa chọn vì hiện trạng chưa có API sản phẩm và scope yêu cầu mock data.
- Viết CSS global cho toàn cửa hàng: không chọn vì dễ ảnh hưởng layout health check và làm lệch style nền; dùng namespace storefront.
- URL ảnh ngoài: không chọn làm mặc định vì phụ thuộc mạng; fallback/placeholder local làm demo ổn định.

## 6. Tác động
- Tác động chính ở frontend. Route history cần fallback về `index.html` khi chạy production hosting; cần xác nhận môi trường phục vụ SPA trước nghiệm thu deep link.
- Schema record bám đúng các trường được người dùng cung cấp nhưng chưa có schema/migration/API source để kiểm chứng kiểu ID, đơn vị tiền, nullability, quy ước `discount_price` và cấu trúc `specs`. Mock không tự quyết định các chi tiết này thay hợp đồng backend; cần đối chiếu Gói 03 trước khi nối API.
- `category_id` cần khớp ID danh mục backend nếu đã có taxonomy. Vì người dùng chưa cung cấp danh sách ID, proposal đề xuất hằng số ID ổn định chỉ cho mock và ghi mapping rõ, chờ xác nhận trước khi tích hợp thật.
- Không thay đổi database, API, `.env` hoặc dữ liệu local.

## 7. Rủi ro
- Chưa có schema hoặc hợp đồng API gói 03 trong mã hiện tại để xác minh kiểu chính xác và semantics trường. Đặc biệt `price`/`discount_price` cần đơn vị/precision, `id`/`category_id` cần kiểu và giá trị, `specs` cần keys thống nhất. Bản mock có thể bám tên cột nhưng không nên dùng làm hợp đồng backend khi chưa xác nhận.
- React Router thêm dependency và cần cấu hình fallback server cho deep links; cần kiểm tra Vite local và cách deploy Laravel/static hosting trước khi hoàn tất route.
- Google Fonts hoặc ảnh từ Internet có thể hỏng khi offline; dùng font fallback và asset placeholder cục bộ.
- Style cũ có selector global áp vào element tương tự (ví dụ `main`); root route storefront cần tránh các selector rộng hoặc đặt cấu trúc để CSS nền không can thiệp.

## 8. Kiểm chứng
Sau khi được duyệt và giao triển khai:
- `pnpm build` thành công; lockfile nhất quán nếu có dependency.
- Mở `/products`, refresh trực tiếp `/products/:id` và điều hướng danh sách → chi tiết → quay lại; kiểm tra route không bị 404 trong Vite và môi trường serving được giao.
- Xác nhận tất cả record có đủ field và kiểu mock nhất quán; cover các danh mục yêu cầu, phân loại áo/quần/váy nam nữ; kiểm thử `discount_price` null/giá khuyến mãi, `stock`, `specs` object và category mapping theo quyết định đã chốt.
- Ảnh URL hợp lệ hiển thị; URL lỗi chuyển sang placeholder một lần, không lặp `onError`.
- Component states render đúng nội dung/action, inputs có label, bàn phím/focus hoạt động.
- Kiểm tra viewport 360px, tablet và desktop: container không vượt 1200px, lưới tương ứng 1/2/4 cột, không có tràn ngang; style health nền tảng giữ nguyên.
- Kiểm thủ công qua trình duyệt nếu có runtime/browser; nếu không, ghi riêng build và giới hạn chưa kiểm trực quan.

## 9. Human Review
Decision: Pending
Reviewer: -
Review Date: -
Approval Source: -
Comments: Cần duyệt proposal trước khi sửa code. Cần xác nhận từ hợp đồng Gói 03 (nếu có): kiểu/giá trị `id`, `category_id`, đơn vị và nullable của giá, quy ước `discount_price`, taxonomy/ID category và key chính thức của `specs`. Workbook công việc chưa truy cập được trong phiên soạn proposal này.
Scope of Rejection: -

## 10. Next Action
Chờ người dùng duyệt proposal và chốt các chi tiết schema/API còn thiếu. Sau khi được duyệt, tạo plan/status cho 04.02–04.03, triển khai trong phạm vi được duyệt, build và review trước bàn giao.
