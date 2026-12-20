# Proposal: Task 01.03 · Nối React với Laravel

## Metadata
ID: 2026-12-20-react-laravel-health-phamngoctan
Author: agent
Owner: Phạm Ngọc Tân
Created: 2026-12-20
Status: approved
Area: gói 01 · FE/BE
Architecture Impact: quy tắc truy cập khác cổng chỉ cho API kiểm tra local
Overrides: none
Related Bugs: none

## 1. Vấn đề
React đã gọi được GET /api/health qua Vite proxy; cần cấu hình CORS rõ ràng cho truy cập trực tiếp và thành viên khác chạy thử theo README.

## 2. Hiện trạng
API và Vite proxy có từ 01.01; PostgreSQL local đã nghiệm thu ở 01.02. Chưa có config/cors.php riêng trong dự án.

## 3. Mục tiêu và phạm vi
Chỉ hoàn thiện kết nối React ↔ Laravel và hướng dẫn nghiệm thu. Không sửa API nghiệp vụ, không làm task thành viên khác.

## 4. Giải pháp
Giữ proxy cùng nguồn là mặc định. Giới hạn truy cập khác nguồn trực tiếp vào /api/health cho frontend trên loopback, không gửi cookie. Thêm test và checklist độc lập.

## 5. Phương án khác
Không mở CORS wildcard cho toàn bộ các API, không đổi proxy đang chạy.

## 6. Tác động
Cấu hình local và hai bài test CORS. Không đổi schema hay .env.

## 7. Rủi ro
CORS không phải phân quyền. Các gói sau muốn hỗ trợ API khác nguồn phải chốt cấu hình riêng.

## 8. Kiểm chứng
Kiểm thử origin local và origin ngoài allowlist, xác nhận giao diện trình duyệt và một thành viên khác chạy được theo README.

## 9. Human Review
Decision: Approved
Reviewer: Phạm Ngọc Tân
Review Date: 2026-12-20
Approval Source: “làm task 3”.
Comments: Phạm vi 01.03. Không bỏ qua bước kiểm thử thành viên.
Scope of Rejection: -

## 10. Next Action
Thực hiện kiểm kỹ thuật; giữ trạng thái chờ nếu thiếu nghiệm thu độc lập.
