# Proposal: Task 04.07 · Nối nút thêm giỏ với API Gói 05

## Metadata
ID: 2027-01-02-task-04-07-cart-api-TranDangNhuQuynh
Author: AI hỗ trợ triển khai
Owner: Trần Đặng Như Quỳnh
Created: 2027-01-02
Status: approved
Area: frontend/src/main.jsx, frontend/src/task05/Task05Pages.jsx
Architecture Impact: dùng API giỏ hàng có auth hiện hữu và login return URL; không đổi backend/schema
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 04.07 yêu cầu nối nút Thêm giỏ với API Gói 05. Storefront hiện gọi API khi có token nhưng thêm vào giỏ mock khi chưa đăng nhập, nên không theo tiêu chí chuyển tới login và có thể làm dữ liệu demo trông như giỏ thật.

## 2. Hiện trạng
- Workbook local `docs/Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsx`, sheet `04 Giao diện cửa hàng`, row 10: Task 04.07; phụ thuộc 04.04 và 05.03; nghiệm thu kiểm sản phẩm/số lượng trong giỏ và chuyển login khi chưa xác thực. Live Google Sheet không truy cập được trong phiên, nên trạng thái mới của bảng chưa được xác nhận.
- Workbook local sheet `05 Giỏ hàng và Đơn hàng`, row 6 đánh dấu 05.03 `Chưa làm`; tuy nhiên workspace hiện có route/controller `POST /api/cart/items` dưới `auth:sanctum`, nhận `product_id` và `quantity`, kiểm tra tồn kho và trả cart JSON. Không tự sửa trạng thái workbook.
- `frontend/src/main.jsx` gọi `/api/cart/items` khi có token, nhưng không truyền login return URL; khi không có token, hàm thêm giỏ dùng state mock.
- `AuthPage` đọc `next` và sau khi login quay về path nội bộ. `CartPage` đang hiển thị `DemoNotice` dù App đã nối route cart với API.

## 3. Mục tiêu và phạm vi
- Card và product detail gửi đúng database product ID cùng số lượng người chọn tới API Gói 05.
- Chưa đăng nhập thì chuyển tới `/login?next=<current path>`; session hết hạn khi gọi API cũng quay lại path đang thao tác.
- Khi API trả thành công, cập nhật state từ response cart để route `/cart` hiển thị đúng dòng sản phẩm và số lượng.
- Cart page do App nối API không hiện nhãn nói dữ liệu là mock.

Ngoài phạm vi: tạo/sửa API Laravel, database, checkout/order/payment, thay đổi UI tổng thể và tự động thêm sản phẩm sau khi người dùng đăng nhập lại.

## 4. Giải pháp
Giữ endpoint `POST /api/cart/items`, dùng `apiRequest` với Bearer token và `loginRedirect` là URL hiện tại. Không gọi demo cart cho sản phẩm storefront; nếu thiếu database ID thì hiện lỗi rõ. Thêm prop chế độ dữ liệu cho CartPage để App báo đây là cart kết nối API, còn preview Task 05 mặc định vẫn giữ demo notice.

## 5. Phương án khác
Giữ demo fallback khi chưa xác thực sẽ không đáp ứng tiêu chí login và làm người dùng nhầm dữ liệu. Không tạo endpoint mới vì controller Gói 05 đã có trong workspace.

## 6. Tác động
Chỉ frontend: storefront action và trạng thái hiển thị CartPage. Không đổi API payload, auth contract, schema hoặc dependency.

## 7. Rủi ro
- API giỏ cần token hợp lệ và database product ID; frontend gửi số lượng, Laravel tiếp tục là nơi kiểm tra tồn kho.
- Bảng local còn đánh dấu dependency 05.03 `Chưa làm` dù source route/controller tồn tại; live board không truy cập được, nên không khẳng định trạng thái phân công/merge mới.

## 8. Kiểm chứng
- Vite build.
- Review call từ product card/detail, request method/path/body, login return, xử lý HTTP/network và state cập nhật từ cart response.
- Notes gate/check. Không gọi dịch vụ thanh toán/email/OAuth thật.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2027-01-02
Approval Source: “làm task 4.07”
Comments: Chỉ thị trực tiếp cho phép triển khai Task 04.07 theo workbook local và API Gói 05 hiện có.
Scope of Rejection: -

## 10. Next Action
Luồng login redirect/API add-to-cart đã triển khai; build và review static đã PASS. Browser acceptance với PostgreSQL chờ môi trường DB và tài khoản token.
