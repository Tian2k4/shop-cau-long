# Proposal: Task 06.07 · Nối đơn thật với thanh toán

## Metadata
ID: 2026-12-30-task-06-07-real-order-payment-flow-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: React task 05 order pages and Laravel payment endpoints
Architecture Impact: connects existing authenticated cart/order APIs to Stripe Checkout and displays persisted order/payment state
Overrides: none
Related Bugs: none

## 1. Vấn đề
Sheet `06 Thanh toán và Email` yêu cầu thay đơn mẫu bằng đơn thật của gói 05. Frontend hiện khởi tạo cart/order demo, cho phép tạo đơn demo khi chưa đăng nhập và trang chi tiết chưa khởi tạo Checkout Session.

## 2. Hiện trạng
- Laravel đã có authenticated cart/order API, tạo đơn từ giỏ trong database và snapshot giá tại server.
- Task 06.03 đã có API tạo Stripe Checkout Session cho chủ đơn.
- Task 06.04 webhook cập nhật trạng thái và gọi email task 06.06; task 06.05 hiển thị kết quả.
- React đã tải dữ liệu cart/order qua API khi có token nhưng vẫn khởi tạo dữ liệu demo và không nối trang chi tiết tới Checkout Session.

## 3. Mục tiêu và phạm vi
- Không tạo đơn mẫu từ giao diện; lịch sử và chi tiết hiển thị đơn thật của tài khoản.
- Cho chủ đơn đang chờ thanh toán mở Stripe Checkout Session bằng API hiện có.
- Sau redirect, trạng thái kết quả và lịch sử được đọc lại từ Laravel.

## 4. Giải pháp
- Khởi tạo cart và order state rỗng, dựa trên API đã xác thực để tải đơn.
- Bỏ nhánh tạo demo order khi submit checkout; chuyển khách chưa đăng nhập tới đăng nhập.
- Thêm hành động Stripe Checkout ở chi tiết order pending, gọi `POST /api/v1/orders/{order}/checkout-session`, rồi chuyển tới `checkout_url` server trả về.
- Dùng status/order/payment API và webhook hiện có; không tính lại tổng tiền tại frontend.

## 5. Phương án khác
- Dùng redirect `/payment/result` để tự đánh dấu paid: không chọn vì chỉ webhook được xác minh mới có quyền cập nhật trạng thái.
- Tiếp tục tạo order local để demo guest: không chọn vì vi phạm yêu cầu thay order mẫu bằng đơn thật.

## 6. Tác động
- Sửa giao diện React của cart/order và hợp đồng docs task 06.01 để khớp thứ tự task hiện tại.
- Không đổi schema, route Laravel, dependency hoặc cấu hình secret.

## 7. Rủi ro
- Luồng thật cần tài khoản đăng nhập, database có dữ liệu sản phẩm và Stripe test configuration; chưa thể khẳng định E2E nếu các cấu hình chưa sẵn.

## 8. Kiểm chứng
- Chạy build frontend và notes consistency.
- Không tạo test mới hoặc gọi Stripe/Mailtrap thật; xác nhận UI gọi đúng endpoint và chỉ chuyển hướng khi API trả checkout URL.

## 9. Human Review
Decision: Approved
Reviewer: Người dùng
Review Date: 2026-12-30
Approval Source: “đọc file excel và tiếp task 06.06 và 06.07 nhe”
Comments: Acceptance trong sheet: giỏ → tạo đơn → thanh toán test → lịch sử được cập nhật → email được nhận.
Scope of Rejection: -

## 10. Next Action
Nối trang order thật với endpoint Checkout Session và cập nhật tài liệu/task status.
