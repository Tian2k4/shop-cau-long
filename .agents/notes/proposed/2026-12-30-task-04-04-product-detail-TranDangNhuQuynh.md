# Proposal: Task 04.04 · Trang chi tiết sản phẩm

## Metadata
ID: 2026-12-30-task-04-04-product-detail-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-30
Status: approved
Area: frontend/src (Gói 04 · Task 04.04)
Architecture Impact: Product detail URL and rendering in the existing React storefront; no API, database or cart integration change
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 04.04 cần mở chi tiết sản phẩm theo ID, hiển thị thông số JSONB của vợt và khóa nút thêm giỏ khi sản phẩm hết hàng. Storefront đang có trang chi tiết và trạng thái disabled, nhưng điều hướng dựa trên `/?product=...`; URL `/products/{id}` chưa được xử lý bởi app đang mount.

## 2. Hiện trạng
- Người dùng giao trực tiếp: “làm task 4.04”.
- Đã đọc workbook local read-only `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 7: task 04.04 (FE), phụ thuộc 04.02; nghiệm thu mở sản phẩm theo ID và nút thêm giỏ disabled khi hết hàng. Ghi chú yêu cầu chi tiết hiển thị thông số JSONB vợt (3U/4U, độ cứng...).
- `frontend/src/main.jsx` đã render chi tiết, giá/tồn kho, `specs` và nút thêm giỏ demo có `disabled={!product.stock}`; `toStorefrontProduct` đang đổi `id` thành slug.
- `frontend/src/pages/ProductPages.jsx` không phải entry page đang được mount; app active được mount từ `main.jsx`.
- Task 04.07 trong workbook mới là nối giỏ với luồng/API của Gói 05; không nằm trong phạm vi 04.04.

## 3. Mục tiêu và phạm vi
- Dùng route `/products/{id}` cho mở trang chi tiết từ card và khi truy cập trực tiếp.
- Tra sản phẩm theo ID số, đồng thời giữ khả năng nhận slug và URL query cũ để không làm hỏng link storefront hiện có.
- Giữ hiển thị giá, tồn kho, thông số sản phẩm từ object `specs` (JSONB), cùng trạng thái hết hàng.
- Giữ nút thêm giỏ disabled khi tồn kho bằng 0; thao tác thêm thật vẫn thuộc task 04.07.

Ngoài phạm vi: API mới/detail fetch, cart state/API, đăng nhập, schema, migration, seeder và thay đổi giao diện tổng thể.

## 4. Giải pháp
Giữ app React và ProductDetail hiện tại. Chuẩn hóa cách đọc định danh từ `/products/{id}`, hỗ trợ query cũ, giữ numeric `id` trong adapter thay vì thay bằng slug, và tìm sản phẩm theo ID hoặc slug. Card điều hướng sang route detail. Dùng nhãn spec hiện có để render JSONB theo từng dòng; giữ fallback với các khóa chưa có nhãn.

## 5. Phương án khác
Không mount `ProductPages.jsx` riêng vì nó chỉ dùng mock tĩnh, trong khi entry page hiện tại đã chứa storefront, adapter API/mock và trang detail đang dùng.

## 6. Tác động
Chỉ đổi React frontend. Không đổi hợp đồng API hoặc dữ liệu; không cài dependency mới.

## 7. Rủi ro
Đổi link detail sang path có thể làm mất link query đang mở; giảm rủi ro bằng cách tiếp tục đọc `?product=` và slug.

## 8. Kiểm chứng
- Build frontend bằng `pnpm build`.
- Kiểm tra điều hướng từ card, mở URL `/products/{id}`, spec JSONB và nút disabled khi `stock === 0` bằng browser smoke check nếu runtime hiện có dùng được.
- Chạy notes index check.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-30
Approval Source: “làm task 4.04”
Comments: Chỉ thị trực tiếp cho phép triển khai Task 04.04; tiêu chí đối chiếu từ workbook local đã đọc read-only.
Scope of Rejection: -

## 10. Next Action
Route theo ID đã được triển khai trên storefront active; xem plan/status để biết validation đã chạy và phần chưa kiểm.
