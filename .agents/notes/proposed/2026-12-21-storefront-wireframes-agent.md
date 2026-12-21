# Proposal: Task 04.01 · Phác giao diện cửa hàng

## Metadata
ID: 2026-12-21-storefront-wireframes-agent
Author: agent
Owner: Chưa phân công
Created: 2026-12-21
Status: approved
Area: docs/; gói 04
Architecture Impact: Quyết định bố cục giao diện danh sách và chi tiết, chưa thay runtime
Overrides: none
Related Bugs: none

## 1. Vấn đề
Gói 04 cần bản phác danh sách và chi tiết trên desktop/mobile trước khi tạo route, component và dữ liệu mẫu.

## 2. Hiện trạng
React hiện có trang kiểm kết nối. Bảng công việc sửa ngày 21/12/2026 ghi 04.01 chưa làm, gói 04 đã chọn nhưng ô tên thành viên trống. Quy chuẩn giao diện trong tab Lộ trình & Kiến trúc yêu cầu màu xanh `#116457`, Inter, lưới 4/2/1 cột.

## 3. Mục tiêu và phạm vi
Phác hai màn hình ở desktop/mobile; chốt vị trí ảnh, giá, tồn kho, bộ lọc và nút thêm giỏ. Không triển khai route, API, giỏ hàng hoặc component của 04.02–04.05.

## 4. Giải pháp
Viết bản phác có bốn bố cục và quy tắc responsive tại `docs/04-01-storefront-wireframes.md` để nhóm review và dùng cho 04.02.

## 5. Phương án khác
Dựng React thật ngay sẽ gộp phạm vi 04.02–04.04 và cần dữ liệu mẫu/API chưa bàn giao; giữ task 04.01 ở mức thiết kế.

## 6. Tác động
Chỉ thêm tài liệu và ghi chú workflow; không thay dữ liệu hoặc dependency.

## 7. Rủi ro
Tên người phụ trách chưa có trong ô đăng ký mới nhất; giữ `Owner: Chưa phân công`, không suy từ nhánh Git.

## 8. Kiểm chứng
Đối chiếu đủ bốn bố cục và năm yếu tố bắt buộc của task; kiểm markdown và note nhất quán.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-21
Approval Source: Người dùng yêu cầu “làm task 4.01”.
Comments: Chỉ thị này cho phép thực hiện bản phác; không xác định lại người được phân công gói 04.
Scope of Rejection: -

## 10. Next Action
Tạo bản phác, kiểm tra và bàn giao cho nhóm dùng ở task 04.02.
