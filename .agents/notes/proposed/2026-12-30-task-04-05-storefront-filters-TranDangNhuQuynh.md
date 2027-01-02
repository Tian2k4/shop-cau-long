# Proposal: Task 04.05 · Tìm kiếm và bộ lọc cửa hàng

## Metadata
ID: 2026-12-30-task-04-05-storefront-filters-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-30
Status: approved
Area: frontend/src (Gói 04 · Task 04.05)
Architecture Impact: React storefront filter state synchronized with browser URL query parameters; no API or database change
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 04.05 yêu cầu tìm kiếm, lọc danh mục/khoảng giá, phản ánh lựa chọn hiện tại, xóa lọc và báo khi không có sản phẩm phù hợp. Storefront đã có các control và Empty State, nhưng trạng thái không được đồng bộ với URL nên không thể chia sẻ hoặc khôi phục một cấu hình lọc.

## 2. Hiện trạng
- Người dùng giao trực tiếp: “làm task 04.05”.
- Đã đọc workbook local read-only `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 8: Task 04.05 (FE), phụ thuộc 04.03; tiêu chí thay đổi bộ lọc đúng, có clear và Empty State; ghi chú đồng bộ bộ lọc lên URL query params.
- Task 04.03 có implementation status `completed`; storefront active ở `frontend/src/main.jsx`.
- Storefront đang có tìm kiếm tên/danh mục, danh mục, giá min/max, còn hàng, sort, nút “Xóa lọc” và Empty State. Các state đang nằm trong component và không đọc/ghi URL.
- Task 04.04 dùng route `/products/{id}` và giữ query string khi cần; thay đổi filter cần bảo toàn luồng điều hướng detail/back.

## 3. Mục tiêu và phạm vi
- Đồng bộ q, category, min/max price, in-stock và sort với query params trên URL.
- Khôi phục bộ lọc khi tải lại URL hoặc quay lại từ trang chi tiết.
- Giữ tìm kiếm, logic filter hiện có, nút Xóa lọc và thông báo không có kết quả.
- Giữ query filter khi mở chi tiết sản phẩm và quay lại danh sách.

Ngoài phạm vi: API tìm kiếm/filter, backend, DB, schema, pagination, và thay đổi giao diện tổng thể.

## 4. Giải pháp
Đọc query params để khởi tạo search/filter state, validate category/sort/price trước khi áp dụng. Khi state thay đổi, serialize các giá trị khác mặc định bằng `history.replaceState`, tránh tạo một history entry cho mỗi ký tự nhập. Khi mở product detail, giữ query hiện hành; nút về danh sách giữ filter query để component khôi phục state.

## 5. Phương án khác
Không thêm React Router hoặc thư viện state mới; `history` API hiện tại đã dùng cho điều hướng detail và đủ cho task.

## 6. Tác động
Chỉ đổi React frontend. Query keys: `q`, `category`, `min_price`, `max_price`, `in_stock`, `sort`. Không đổi dữ liệu hoặc API.

## 7. Rủi ro
Query param có thể chứa category không còn tồn tại hoặc giá không hợp lệ; bỏ giá trị không hợp lệ và fallback về mặc định.

## 8. Kiểm chứng
- Build frontend bằng `pnpm build`.
- Review state khởi tạo từ URL, serialize, reset, Empty State và điều hướng detail/back.
- Chạy notes gate/index check.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-30
Approval Source: “làm task 04.05”
Comments: Chỉ thị trực tiếp cho phép triển khai Task 04.05; tiêu chí đối chiếu từ workbook local đã đọc read-only.
Scope of Rejection: -

## 10. Next Action
Đồng bộ URL đã được triển khai; xem plan/status để biết validation đã chạy và phần chưa kiểm.
