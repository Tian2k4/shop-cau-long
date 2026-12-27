# Proposal: Task 04.02 — Route, bố cục chung và dữ liệu sản phẩm giả

## Metadata
ID: 2026-12-21-storefront-task-04-02-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-21
Status: proposed
Area: frontend/src (Gói 04 · Task 04.02)
Architecture Impact: React storefront routes, shared UI primitives and mock data shaped by the PostgreSQL/API contract; no backend/schema change
Overrides: none
Related Bugs: none

## 1. Vấn đề
Frontend hiện là health-check page và chưa cung cấp route hoặc bộ mẫu UI cho cửa hàng. Task 04.02 cần tạo nền route/list/detail và dữ liệu giả theo contract sản phẩm để Gói 04 và các gói tiêu thụ component có thể làm việc trước khi API thật sẵn sàng.

## 2. Hiện trạng
- `frontend/src/` hiện có `main.jsx` và `styles.css`. `main.jsx` gọi `GET /api/health`; `styles.css` có style nền tảng global cho trang hiện tại.
- Stack frontend là React + Vite; chưa có router/component/data module trong `src/`.
- Workbook `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx` đã được đọc ở chế độ chỉ đọc, không chạy macro:
  - Sheet **04 Giao diện cửa hàng**, dòng task 04.02: FE; “Tạo route, bố cục chung và bộ dữ liệu giả theo API sản phẩm”; phụ thuộc `04.01, 03.01`; nghiệm thu “Chuyển được giữa danh sách và chi tiết mà chưa cần API thật”; ghi chú “Dựng bộ component dùng chung (Button, Input, Card, Badge, Loading/Error) và mock JSON”. Trạng thái bảng là “Chưa làm”, ưu tiên P0.
  - Sheet **Lộ trình & Kiến trúc**: 04 dựng giao diện mẫu từ sớm; React hiển thị dữ liệu/trạng thái và gọi API Laravel, không đọc PostgreSQL trực tiếp; Gói 04 dẫn dắt component dùng chung; một nguồn màu/font/spacing/radius, không hard-code token rải rác; desktop container 1200px và lưới 4/2/1, kiểm ở 360px; style hướng sáng, gọn, ảnh sản phẩm nổi bật.
  - Sheet **CSDL & API Contract**, bảng `products`: `id`, `category_id`, `name`, `slug (unique)`, `price (bigint VND)`, `discount_price`, `stock`, `thumbnail_url`, `specs (JSONB + index GIN)`, `is_active`. `specs` lưu thông số vợt gồm trọng lượng 3U/4U/5U, điểm cân bằng, độ cứng và mức căng tối đa.
  - API contract public: `GET /api/v1/categories`, `GET /api/v1/products` với query `q`, `category`, `min_price`, `max_price`, `weight`, `balance`, `in_stock`, `sort`, `page`; chi tiết `GET /api/v1/products/{id_or_slug}`. Task 04.02 chưa nối API; mock chỉ cần theo shape trả về để thay nguồn sau.
- Bảng ghi task 04.01 đã hoàn thành. Phụ thuộc 03.01 là chốt danh mục/trường sản phẩm/API cùng các gói; bảng đang ghi 03.01 “Chưa làm” tại sheet 03. Người dùng giao lập proposal chứ chưa xác nhận dependency đã được đáp ứng, nên đây là điều kiện trước khi triển khai phần cần taxonomy/schema backend.
- Không có proposal/implementation/bug khác cho Task 04.02 ngoài proposal tổng thể `2026-12-21-storefront-ui-TranDangNhuQuynh.md`; proposal này phân rã scope task cụ thể theo workbook.

## 3. Mục tiêu và phạm vi
Task 04.02, chỉ triển khai sau khi proposal được duyệt và dependency/contract cần thiết được xác nhận:
- Routes `/products` và `/products/:id_or_slug` cho trang danh sách và chi tiết; chuyển qua lại bằng dữ liệu giả, chưa cần API thật.
- Bộ component dùng chung: `Button`, `Input`, `Card`, `Badge`, `LoadingState`, `ErrorState` và `EmptyState` theo yêu cầu sản phẩm/UI chung của nhóm.
- `mockProducts` theo đúng product fields: `id`, `category_id`, `name`, `slug`, `price`, `discount_price`, `stock`, `thumbnail_url`, `specs`, `is_active`.
- Dữ liệu gồm vợt cầu lông, giày, áo/quần/váy nam nữ, tất, cuốn cán vợt và dây cước; hình ảnh có fallback local khi URL lỗi.
- Giữ global style nền tảng, bổ sung token và CSS storefront có namespace; màu chính `#116457`, hover `#0D5146`, header `#12304A`, nền `#F2F7FA`, thẻ trắng, chữ `#172E44`, chữ phụ `#475569`, viền `#CBD5E1`, màu nhẹ `#DEF4F1`; success `#166534`, warning `#92400E`, error `#B91C1C`; font Inter/system-ui, spacing 8/16/24/32px, radius 8px cho input/button và 12px cho card.
- Bố cục chung container max-width 1200px, responsive 4/2/1 cột và kiểm ở viewport 360px, không tràn ngang.

Ngoài phạm vi: API/backend/DB/migration/seed, list filtering implementation của task 04.05, nối API 04.06, chức năng cart 04.07, tích hợp thật với Gói 03, và toàn bộ các task 04.03 trở đi trừ phần bố cục/list tối thiểu cần để nghiệm thu chuyển trang.

## 4. Giải pháp
1. Tạo routing pathname `/products` và `/products/:id_or_slug`. Kiểm tra dependency hiện có trước; nếu chưa có router, đề xuất dùng `react-router-dom` và cập nhật manifest/lockfile khi triển khai được duyệt. Có fallback route cho đường dẫn không tồn tại.
2. Tách UI primitives thành các component nhỏ có props rõ ràng, semantic markup và keyboard/focus behavior. `Input` có label; `Button` hỗ trợ variant/disabled/loading; state components nhận title/message/action; `Card` và `Badge` tái sử dụng mà không gắn nghiệp vụ riêng.
3. Tạo dữ liệu cục bộ `frontend/src/data/mockProducts.js`. Mỗi object chỉ dùng các key contract đã chốt; `price`/`discount_price` là integer VND (discount có thể null), `stock` integer, `is_active` boolean, `specs` object JSON-compatible. Ví dụ `specs` cho vợt chứa `weight`, `balance`, `flexibility`, `max_tension`; với mặt hàng khác dùng object rỗng hoặc thông số tương ứng sau khi 03.01 xác nhận convention.
4. Dùng danh mục mapping local cho các nhóm mặt hàng. `category_id` phải ổn định; do bảng không liệt kê ID cụ thể, dùng các ID demo riêng có chú thích cho đến khi 03.01 xác nhận giá trị seed/ID thực. Không tự khẳng định mock ID là PostgreSQL ID production. Phân loại nam/nữ cho áo, quần, váy được ghi trong `specs` nếu chưa có cột gender/category riêng trong contract.
5. Tạo list và detail page tối thiểu để chuyển bằng route. Card hiển thị tên, giá/giá khuyến mãi, trạng thái hết hàng, thumbnail và badge. Ảnh lỗi chuyển về asset fallback local đúng một lần.
6. Nạp stylesheet storefront scoped, không viết lại selector global. Dùng một bộ CSS variables làm nguồn token. Giữ nội dung trang health check hiện có hoạt động.
7. Chỉ dùng dữ liệu giả; chưa gọi endpoint thật. Shape mock theo contract giúp task 04.06 đổi data source mà không phải sửa view model không cần thiết.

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
- `frontend/src/assets/product-placeholder.svg`
- `frontend/src/storefront.css`
- `frontend/src/routes.jsx` hoặc cấu hình route đặt trong `main.jsx` (chọn một điểm cấu hình duy nhất khi triển khai)

Sửa:
- `frontend/src/main.jsx` — gắn router, giữ hành vi health nền tảng phù hợp.
- `frontend/src/styles.css` — giữ style nền hiện có, chỉ bổ sung token/import nếu cần; style trang mới nằm trong `storefront.css`.
- `frontend/package.json`, `frontend/pnpm-lock.yaml` — chỉ khi dependency router cần thiết chưa có.

## 5. Phương án khác
- Dùng URL hash: không chọn vì workbook và yêu cầu task chỉ rõ route danh sách/chi tiết; pathname giúp deep-link và refresh trang sản phẩm.
- Đợi API thật rồi mới làm: không chọn vì Task 04.02 nghiệm thu rõ việc chuyển list/detail chưa cần API thật và quy định mock JSON.
- Đưa toàn bộ style cửa hàng vào selector global: không chọn vì dễ thay đổi trang health và các gói dùng chung; dùng namespace để kiểm soát phạm vi.
- Dùng ảnh ngoài làm ảnh mặc định: không chọn vì demo phụ thuộc mạng; dùng fallback local.

## 6. Tác động
- Chỉ thêm UI và mock data ở frontend, không thêm bảng/API/migration hoặc thay đổi backend.
- Component/token là mẫu để các gói khác dùng; token phải khai báo một nguồn và CSS component không hard-code các giá trị giao diện đã chuẩn hóa.
- Contract hiện nói `discount_price` nhưng không ghi rõ nullability; mock đề xuất cho phép null. `specs` là JSONB và cần giữ object, không serialize thành chuỗi. `is_active` có trong schema; mock chỉ nên đưa sản phẩm active vào public-facing list hoặc dùng inactive fixture riêng để test nếu cần.
- Endpoint base path của API là `/api/v1`; Task 04.02 chưa gọi API. Không trộn route React `/products` với endpoint Laravel `/api/v1/products`.

## 7. Rủi ro
- Phụ thuộc `03.01` chưa hoàn thành theo workbook, nên category IDs và taxonomy cụ thể chưa chốt. Có thể tạo mock shape trước, nhưng mapping ID để nối API phải chờ Gói 03 xác nhận.
- Cần xác định `discount_price` null/0 semantics khi backend/API triển khai; UI không nên tự coi 0 là giá giảm hợp lệ.
- Deep-link refresh cần Vite/hosting fallback; build pass riêng chưa chứng minh hosting production đã rewrite path.
- Font Inter có thể chưa cài local; dùng Inter trước và system-ui dự phòng theo quy chuẩn để không phụ thuộc mạng.
- Ảnh remote trong mock có thể lỗi; fallback phải là asset local và tránh vòng lặp `onError`.

## 8. Kiểm chứng
Sau khi được duyệt và triển khai:
- `pnpm build` thành công; kiểm lockfile nếu thay dependency.
- Route `/products` mở danh sách; click sản phẩm đi `/products/:id_or_slug`; refresh route chi tiết vẫn hiển thị record giả tương ứng; id/slug không tồn tại hiển thị ErrorState.
- Mock record có đủ contract fields và type expectations: integer VND price/stock, optional/null discount, string slug/name/thumbnail URL, object specs, boolean active; các nhóm hàng yêu cầu và dữ liệu `specs` vợt có đủ trường đặc thù.
- Ảnh lỗi dùng fallback local; hết hàng và giảm giá được phân biệt bằng text/badge, không dùng màu đơn lẻ.
- Kiểm component states, label, keyboard/focus và disabled/loading behavior.
- Kiểm 360px, tablet, desktop: container tối đa 1200px, lưới 1/2/4 cột, không cuộn ngang; giữ nguyên layout health check.
- Ghi nhận kiểm tra bằng chứng thực tế; không xem trạng thái task trong workbook là bằng chứng code/test đạt.

## 9. Human Review
Decision: Pending
Reviewer: -
Review Date: -
Approval Source: -
Comments: Task 04.02 phụ thuộc 04.01 và 03.01 theo workbook. 04.01 được ghi Hoàn thành; 03.01 được ghi Chưa làm trong bản workbook hiện đọc. Cần người phụ trách Gói 03 xác nhận schema/category ID/`discount_price` nullability và specs conventions trước khi nối dữ liệu thật. Proposal này chỉ xin duyệt phạm vi Task 04.02; chưa cho phép sửa code.
Scope of Rejection: -

## 10. Next Action
Chờ duyệt proposal và xác nhận điều kiện phụ thuộc 03.01. Sau khi duyệt, lập plan/status cho Task 04.02 rồi triển khai; chưa làm các task 04.03–04.08.
