# Proposal: Task 04.02–04.03 · Nền tảng giao diện và danh sách sản phẩm

## Metadata
ID: 2026-12-26-storefront-ui-04-02-04-03-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-26
Status: proposed
Area: frontend/src (Gói 04 · Task 04.02–04.03)
Architecture Impact: React storefront UI, client routes and mock data matching the supplied PostgreSQL/API contract; no backend or database change
Overrides: none
Related Bugs: none

## 1. Vấn đề
Gói 04 cần đưa giao diện cửa hàng từ bản xem trước hiện tại sang cấu trúc có thể phát triển tiếp: route danh sách/chi tiết, bố cục Header/Footer và component dùng chung, cùng dữ liệu giả khớp hợp đồng CSDL/API. Bản xem trước đang tập trung trong `main.jsx`, chưa chia component và dữ liệu theo hợp đồng mới. Style nền tảng ban đầu của React (khung `main` tối đa 44rem cho trang trạng thái) đã bị thay khi thêm giao diện xem trước, làm trang `/status` dùng chung khung 1200px và không còn giữ bố cục nền tảng.

## 2. Hiện trạng
- `frontend/src/` hiện có `main.jsx` và `styles.css`; giao diện danh sách/chi tiết, dữ liệu minh họa và các thành phần đang viết chung trong `main.jsx`.
- `main.jsx` hiện điều hướng bằng state/path thủ công; chưa có route `/products` và `/products/:id` theo cấu trúc trang độc lập.
- `styles.css` có khung storefront tối đa 1200px, các breakpoint cho lưới sản phẩm, palette gần với quy chuẩn và trang `/status`. Quy tắc nền tảng `main { max-width: 44rem; margin: 3rem auto; padding: 0 1.25rem }` từ nền 01.01 đã mất.
- Đã khôi phục khung 44rem cho `.status-page` riêng trong `frontend/src/styles.css`; trang storefront vẫn dùng container 1200px. Đây là phần sửa nền tảng được yêu cầu trước proposal.
- `frontend/package.json` hiện có React/React DOM và Vite; chưa có router hoặc thư viện component UI.
- Yêu cầu, phân công, quy chuẩn UI và hợp đồng CSDL/API trong proposal này lấy từ chỉ thị trực tiếp hiện tại của người dùng. Người dùng cho biết đây là toàn bộ yêu cầu chính thức liên quan 04.02 và 04.03; không thêm suy đoán về trạng thái nghiệm thu ở workbook.
- Đã có proposal cũ `2026-12-21-storefront-ui-TranDangNhuQuynh.md` cho phạm vi gần tương tự. File đó đang là thay đổi chưa track trong workspace nên proposal này được tạo riêng, không ghi đè nội dung có sẵn.

## 3. Mục tiêu và phạm vi
Thực hiện đúng hai task được giao cho Trần Đặng Như Quỳnh, nhánh `TranDangNhuQuynh`:

- **04.02:** tạo các route `/products` và `/products/:id`; bố cục Header/Footer; bộ component dùng chung `Button`, `Input`, `Card`, `Badge`, `EmptyState`, `ErrorState`, `LoadingState`; tạo dữ liệu giả `mockProducts` theo schema PostgreSQL đã cung cấp.
- **04.03:** dựng thẻ sản phẩm và lưới responsive 4 cột desktop, 2 cột tablet, 1 cột mobile; ảnh đồng tỷ lệ, có ảnh fallback khi URL ảnh lỗi; hiển thị badge Hết hàng khi `stock = 0` và badge khuyến mãi khi có giá giảm.
- Bám quy chuẩn màu, font, cỡ chữ, khoảng cách và bo góc nêu trong chỉ thị. Container desktop tối đa 1200px, căn giữa; giao diện không cuộn ngang ở viewport 360px.
- Dữ liệu giả có danh mục vợt, giày, áo/quần/váy nam nữ, tất, cuốn cán và dây cước; có sản phẩm tồn kho dương và bằng 0.
- Giữ nguyên phạm vi mock cho đến khi API Gói 03 sẵn sàng; không kết nối API sản phẩm thật trong task này.

Ngoài phạm vi: API/Laravel, migration/schema/seed, quản trị CRUD, xác thực, giỏ hàng thật, đơn hàng, thanh toán, email, chatbot và các task Gói 04 sau 04.03.

## 4. Giải pháp
1. Duy trì style nền tảng trang `/status` trong scope riêng để selector khung của storefront không làm thay đổi bố cục health check. Toàn bộ CSS mới của cửa hàng dùng namespace hoặc class theo component, tránh selector global rộng cho `main`, `section`, `h1`, `button` và `[role="status"]`.
2. Tách phần giao diện thành component và page trong `frontend/src/components/` và `frontend/src/pages/`; giữ Header/Footer dùng chung cho các route storefront. Tái sử dụng các component UI cho thẻ, form và trạng thái.
3. Dùng router client hỗ trợ pathname để phân giải chính xác `/products` và `/products/:id`. Chỉ thêm dependency router nếu chọn giải pháp đó; cập nhật manifest và lockfile cùng nhau. Giữ `/status` hoạt động.
4. Tạo module dữ liệu xuất `mockProducts` với các trường `id`, `category_id`, `name`, `slug`, `price`, `discount_price`, `stock`, `thumbnail_url`, `specs`. Giá là số nguyên VND tương ứng bigint; tồn kho là số nguyên không âm; `specs` là object JSON-serializable. Thêm mapping danh mục mock đủ các nhóm yêu cầu và dùng `specs` cho thuộc tính biến thể như trọng lượng, điểm cân bằng, độ cứng, mức căng, size, màu và giới tính.
5. Tạo product card có vùng ảnh cùng tỷ lệ. Khi ảnh lỗi, chuyển sang asset fallback cục bộ và tránh lặp sự kiện lỗi nếu fallback cũng không tải được. Badge khuyến mãi dựa trên `discount_price` hợp lệ; badge hết hàng dựa trên `stock === 0`.
6. Dùng palette chính xác: xanh `#116457`, hover `#0D5146`, nền trang `#F2F7FA`, thẻ trắng, chữ `#172E44`, chữ phụ `#475569`, viền `#CBD5E1`, header `#12304A`, nhấn nhẹ `#DEF4F1`, trạng thái thành công/cảnh báo/lỗi `#166534`/`#92400E`/`#B91C1C`. Font Inter với `system-ui` dự phòng; nội dung 16px, chú thích 14px, tiêu đề trang 28px, mục 20px; spacing theo bội 8px; input/nút radius 8px, thẻ 12px.

File dự kiến:
- Sửa `frontend/src/main.jsx`, `frontend/src/styles.css`.
- Tạo Header/Footer, các component UI dùng chung, trang danh sách/chi tiết, module `mockProducts`, stylesheet storefront có scope và asset fallback cục bộ trong `frontend/src/`.
- Chỉ sửa `frontend/package.json` và `frontend/pnpm-lock.yaml` nếu cần router dependency.
- Không tạo tài liệu mới trong `docs/`.

## 5. Phương án khác
- Tiếp tục dồn UI, route và dữ liệu vào `main.jsx`: không chọn vì làm component khó dùng chung và khó duy trì khi các task Gói 04 tiếp nối.
- Chỉ dùng state để giả route: không chọn vì task yêu cầu pathname `/products` và `/products/:id` có thể mở trực tiếp.
- Dùng ảnh ngoài làm fallback mặc định: không chọn vì phụ thuộc mạng; dùng asset local để demo ổn định.
- Viết lại CSS nền tảng toàn cục cho storefront: không chọn vì có thể làm lệch `/status`; giới hạn style theo phạm vi trang/component.

## 6. Tác động
- Thay đổi tập trung ở React frontend. Không thay đổi API, cơ sở dữ liệu, backend hoặc cấu hình bí mật.
- Deep link khi refresh cần Vite/hosting chuyển request về SPA entry; kiểm tra môi trường local và ghi giới hạn nếu chưa có cấu hình serving production.
- Mock dữ liệu bám đúng tên trường và kiểu khái niệm trong hợp đồng người dùng cung cấp. Giá trị ID cụ thể và nội dung `specs` chỉ phục vụ mock, không được coi là ID hoặc payload thật của Gói 03.
- Không tải ảnh hoặc font vào repo từ nguồn ngoài; nếu Inter không sẵn có, trình duyệt dùng `system-ui`.

## 7. Rủi ro
- Backend Gói 03 chưa được bàn giao trong nội dung hiện tại, nên chưa thể đối chiếu giá trị ID category hoặc các key `specs` với payload thực tế. Giữ mapping mock nội bộ và ghi nhận điểm nối cần đối chiếu khi tích hợp API.
- Router pathname có thể cần cấu hình fallback theo nơi triển khai; Vite local không chứng minh hosting production đã cấu hình.
- Một ảnh lỗi hoặc asset fallback lỗi có thể tạo vòng lặp nếu không chặn gán lại cùng URL; xử lý một lần trong handler ảnh.
- Việc tái cấu trúc UI có thể làm mất hành vi bản xem trước hiện tại; giữ `/status` và phạm vi storefront đã yêu cầu, không mang theo các chức năng nghiệp vụ chưa được giao.

## 8. Kiểm chứng
Sau khi proposal được duyệt:
- Build frontend bằng `pnpm build`; xác nhận lockfile nhất quán nếu có thay đổi dependency.
- Mở trực tiếp `/products` và `/products/:id`, refresh trang chi tiết, chuyển danh sách ↔ chi tiết; xác nhận `/status` còn hoạt động.
- Đối chiếu mock record đủ trường, giá nguyên VND, stock nguyên không âm, `specs` là object, category mapping phủ các nhóm sản phẩm đã giao và có stock dương/bằng 0.
- Kiểm tra badge hết hàng/khuyến mãi, ảnh cùng tỷ lệ và fallback khi ảnh lỗi; kiểm tra các state component có nội dung phù hợp.
- Kiểm tra bố cục 360px, tablet và desktop: lần lượt 1/2/4 cột, container desktop không vượt 1200px, không cuộn ngang, trang `/status` giữ khung nền tảng 44rem.
- Chỉ ghi PASS sau khi từng kiểm tra thực sự chạy; nếu không có trình duyệt thì nêu rõ phần kiểm tra trực quan chưa chạy.

## 9. Human Review
Decision: Pending
Reviewer: -
Review Date: -
Approval Source: -
Comments: Chờ người dùng duyệt proposal trước khi triển khai 04.02–04.03. Yêu cầu task và hợp đồng được lấy theo thông tin chính thức người dùng cung cấp trong chat ngày 26/12/2026.
Scope of Rejection: -

## 10. Next Action
Chờ người dùng duyệt proposal. Sau khi được duyệt, tạo plan/status cho 04.02–04.03, triển khai đúng phạm vi và review trước bàn giao.
