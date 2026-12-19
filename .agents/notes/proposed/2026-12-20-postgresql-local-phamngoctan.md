# Proposal: Task 01.02 · PostgreSQL local và môi trường mẫu

## Metadata
ID: 2026-12-20-postgresql-local-phamngoctan
Author: agent
Owner: Phạm Ngọc Tân
Created: 2026-12-20
Status: approved
Area: gói 01
Architecture Impact: PostgreSQL và pgAdmin local, không đổi schema
Overrides: none
Related Bugs: none

## 1. Vấn đề
01.01 đã có API kiểm kết nối, nhưng .env.example còn mặc định SQLite và Docker chưa có pgAdmin.

## 2. Hiện trạng
Repo có compose.yaml dùng PostgreSQL 16 và health API đã thử với PostgreSQL thật. Chi tiết 01.02 yêu cầu file mẫu và Docker PostgreSQL + pgAdmin.

## 3. Mục tiêu và phạm vi
Thành viên tạo môi trường PostgreSQL local theo mẫu. Không ghi đè .env đang có, không chạy migration hoặc seed, không dùng dữ liệu thật.

## 4. Giải pháp
Chỉnh .env.example, giữ lệnh Compose PostgreSQL cũ và thêm file Compose tùy chọn cho pgAdmin. Cổng chỉ bind loopback. Mật khẩu chỉ điền trên máy cá nhân.

## 5. Phương án khác
Có thể dùng PostgreSQL và pgAdmin cài sẵn. Không bắt buộc thành viên mở pgAdmin nếu chỉ cần chạy dự án.

## 6. Tác động
Không thay API, schema hoặc môi trường kiểm thử SQLite in-memory. Bootstrap chỉ tạo SQLite cho môi trường SQLite cũ.

## 7. Rủi ro
Cổng local có thể trùng; đổi DB_PORT hoặc PGADMIN_PORT. Mật khẩu đã khởi tạo trong volume không tự đổi nếu sửa .env.

## 8. Kiểm chứng
Kiểm tra cấu hình thiếu mật khẩu bị từ chối; thử Compose riêng, Laravel trả 200 qua PostgreSQL và pgAdmin truy cập được trên localhost.

## 9. Human Review
Decision: Approved
Reviewer: Phạm Ngọc Tân
Review Date: 2026-12-20
Approval Source: “giờ bạn làm task thứ 2 trong phần công việc của tôi”.
Comments: Chỉ task 01.02. Commit và push lên PhamNgocTan trước khi cập nhật bảng.
Scope of Rejection: -

## 10. Next Action
Triển khai và kiểm tra bằng dữ liệu tạm.
