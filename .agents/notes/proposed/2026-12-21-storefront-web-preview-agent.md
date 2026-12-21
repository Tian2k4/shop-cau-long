# Proposal: Giao diện web theo bản phác 04.01

## Metadata
ID: 2026-12-21-storefront-web-preview-agent
Author: agent
Owner: Chưa phân công
Created: 2026-12-21
Status: approved
Area: frontend/; gói 04
Architecture Impact: Trang React mặc định hiển thị cửa hàng mẫu; trang kiểm kết nối chuyển sang /status
Overrides: 2026-12-21-storefront-wireframes-agent
Related Bugs: none

## 1. Vấn đề
Task 04.01 trước đó mới có bản phác Markdown, trong khi người dùng cần xem giao diện web thực tế theo bản phác.

## 2. Hiện trạng
React đang chỉ hiện trang kiểm kết nối Laravel. Bản phác 04.01 đã định vị ảnh, giá, tồn kho, bộ lọc và nút thêm giỏ cho desktop/mobile.

## 3. Mục tiêu và phạm vi
Hiện danh sách và chi tiết sản phẩm mẫu trong React, responsive theo bản phác. Chỉ làm phần giao diện và tương tác xem/lọc bản demo. Không thêm API sản phẩm, đăng nhập hay xử lý giỏ hàng thật.

## 4. Giải pháp
Thay trang React mặc định bằng giao diện cửa hàng dùng dữ liệu mẫu gắn nhãn minh họa, hình sản phẩm SVG tự vẽ. Giữ trang kiểm kết nối tại `/status`. Lọc và chuyển chi tiết trong trình duyệt; nút giỏ hàng thông báo chưa kết nối.

## 5. Phương án khác
Chờ API sản phẩm sẽ không có giao diện để nhóm duyệt. Dùng ảnh bên ngoài gây phụ thuộc mạng; hình SVG local đủ cho bản xem trước.

## 6. Tác động
Sửa `frontend/src/main.jsx`, `frontend/src/styles.css`; không thay Laravel, schema hoặc dependency.

## 7. Rủi ro
Dữ liệu mẫu không phải giá/tồn kho thật; đánh dấu minh họa trên giao diện và không tạo giỏ hàng giả.

## 8. Kiểm chứng
Build React; xem danh sách, chi tiết, lọc, mobile 360 px và trang `/status` trong trình duyệt.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-21
Approval Source: Người dùng yêu cầu “làm giao diện web thôi và làm theo proposal đi”.
Comments: Mở rộng phần bàn giao của 04.01 sang giao diện React xem trước, chưa nhận là hoàn thành các task triển khai API và giỏ hàng.
Scope of Rejection: -

## 10. Next Action
Làm giao diện web, kiểm tra và bàn giao local.
