---
name: review-pr
description: Chuẩn bị bàn giao và mô tả PR của Shop bán đồ cầu lông; thực hiện commit, push hoặc mở PR chỉ khi người dùng yêu cầu hành động tương ứng.
---

# Bàn giao và chuẩn bị PR

Đọc [Git workflow](../../../docs/git-workflow.md) và skill `project-review`. Kiểm Git thực tế, scope, test và file mới; không tự chọn nhánh thành viên hoặc tạo nhánh như tác dụng phụ của review.

Mặc định: soạn báo cáo local theo `.github/pull_request_template.md`, ghi thay đổi, kết quả test thật và rủi ro. Chưa có `.git` vẫn bàn giao local được; nêu rõ chưa có diff/commit Git để đối chiếu.

Khi người yêu cầu commit/push/PR, xác định đúng repo/nhánh và kiểm file stage. Loại `.env`, dependency, `.tools`, SQLite, key/token và dữ liệu thật; giữ `.env.example` với giá trị mẫu. Không stage toàn bộ thiếu kiểm tra, không force-push, không tự merge. Yêu cầu commit không tự cấp quyền push; yêu cầu push không tự cấp quyền merge.

Mô tả PR nêu vấn đề và hành vi sau sửa, kiểm chứng và giới hạn. Chỉ báo link PR/commit/push đã quan sát được. Giữ status triển khai và trạng thái Git độc lập.
