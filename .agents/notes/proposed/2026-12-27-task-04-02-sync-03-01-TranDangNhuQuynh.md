# Proposal: Task 04.02 · Dùng storefront hiện có và đồng bộ Task 03.01

## Metadata
ID: 2026-12-27-task-04-02-sync-03-01-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-27
Status: approved
Area: frontend/src (Task 04.02 trên nhánh NguyenThanhTam)
Architecture Impact: Dùng lại storefront hiện hữu; đồng bộ mock/adapter với schema, API và seeder Task 03; không dựng thêm trang cửa hàng
Overrides: 2026-12-27-task-04-02-TranDangNhuQuynh
Related Bugs: BUG-TAM-005

## 1. Vấn đề
Lượt triển khai trước thay entry point và CSS storefront cũ bằng một trang sản phẩm khác. Người dùng yêu cầu quay lại giao diện cũ, không tạo thêm giao diện, và tiếp tục Task 04.02 trên nhánh `NguyenThanhTam` để khớp dữ liệu Task 03.01. Nhánh remote có migration/model/API/seeder; storefront hiện đã gọi API nhưng fallback còn 8 record theo taxonomy cũ.

## 2. Hiện trạng
- Workspace ban đầu ở nhánh `TranDangNhuQuynh`; nhánh local `NguyenThanhTam` chưa có, nhưng `origin/NguyenThanhTam` tồn tại. Đã tạo local tracking branch theo yêu cầu trực tiếp; không commit/push.
- Trên nhánh `NguyenThanhTam`, `frontend/src/main.jsx` đang có storefront cũ, `/admin`, `/status`, và GET `/api/v1/products?per_page=100` với adapter API.
- Seeder `app-web/database/seeders/DatabaseSeeder.php` định nghĩa 5 category và 24 product; schema migration dùng `categories(id,name,slug,supports_stringing)` và `products(id,category_id,name,slug,price,discount_price,stock,thumbnail_url,specs,is_active)`. `specs` dùng keys như `weight`, `balance`, `stiffness`, `max_string_tension`.
- Bản seed danh mục/sản phẩm hiện trên nhánh `NguyenThanhTam` là căn cứ so khớp; không thêm schema hoặc UI mới.

## 3. Mục tiêu và phạm vi
- Giữ nguyên giao diện cửa hàng và trang quản trị đã có trên nhánh `NguyenThanhTam`.
- Đồng bộ mock dự phòng và adapter API với đúng 5 category/24 product theo seeder Task 03.
- Giữ đúng tên cột và kiểu tiền/tồn kho; adapter UI tách riêng để storefront cũ vẫn dùng slug, category label, màu/art/tag/spec list.
- Không dựng route/page/layout storefront thứ hai.

Ngoài phạm vi: sửa API/backend/migration/seeder, thay đổi UI/UX storefront hoặc Admin, cart/order/auth, commit/push/merge.

## 4. Giải pháp
- Dùng data module hiện có `frontend/src/data/mockProducts.js` làm mock canonical theo seeder; `main.jsx` import và chuyển đổi thành view model bằng adapter.
- Áp dụng cùng adapter cho payload API, dùng category relation API; map slug cho route query hiện hữu.
- Giữ vector art hiện có của storefront khi API `thumbnail_url` null; không thêm giao diện.
- Hoàn tác chỉ các file UI mới được lượt trước thêm, khôi phục file đã tồn tại bị ghi đè, và giữ các file/user note khác.

## 5. Phương án khác
- Dựng ProductPages mới: loại vì storefront hiện tại đã có list/detail, search/filter và Admin.
- Dùng mock 14 record từ yêu cầu trước: loại vì không khớp 5 category/24 products của seeder Task 03.
- Bỏ mock và bắt buộc API: loại vì cửa hàng cần fallback khi API không chạy.

## 6. Tác động
Thay đổi tập trung ở frontend mock/adapter. Không đổi payload/route API, backend, dependency hay giao diện. Mock mirror dữ liệu seeder; API vẫn là nguồn ưu tiên khi chạy.

## 7. Rủi ro
- API `thumbnail_url` nullable; giữ art fallback của UI.
- Mock IDs theo thứ tự seed trên DB sạch; điều hướng storefront dùng slug, không phụ thuộc ID môi trường.
- API unavailable thì storefront dùng mock; API available thì response thật thay mock.
- Seeder Task 03 hiện có 8 record `discount_price > price`, trái validation/API contract. Frontend không hiển thị giá khuyến mãi sai; dữ liệu gốc được giữ nguyên và bug ghi ở `BUG-TAM-005` để owner Task 03 xử lý.

## 8. Kiểm chứng
- Đối chiếu mock với seeder: 5 category, 24 product, slug/giá/discount/stock/specs.
- `pnpm build`.
- Kiểm route/adapter, gate/notes-index, `git diff --check`, project review.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-27
Approval Source: “quay lại giao diện cũ  có giao diện cũ rồi ko tạo thêm giao diện nữa làm tiếp theo cho task 04.02 kết task 3.01 trên nhánh git NguyenThanhTam cho khớp dữ liệu”
Comments: Chỉ thị trực tiếp cho phép quay về storefront cũ, làm trên branch NguyenThanhTam và đồng bộ data với Task 03.01; không yêu cầu commit/push.
Scope of Rejection: -

## 10. Next Action
Giữ storefront hiện hữu, đồng bộ mock/adapter với seeder/API Task 03 rồi build và review.

