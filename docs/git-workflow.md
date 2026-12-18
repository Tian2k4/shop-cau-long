# Nhóm và quy trình Git

Repo chính thức: https://github.com/Tian2k4/shop-cau-long. Nhánh tích hợp `main`. Nhóm trưởng: Phạm Ngọc Tân. Theo thông tin người dùng, các nhánh cá nhân đã được tạo trên GitHub:

Đề tài đã đính chính thành **Shop bán đồ cầu lông**. Theo yêu cầu tiếp theo của người dùng, repo GitHub được đổi tên thành `shop-cau-long`, mô tả cập nhật tương ứng và remote local trỏ tới URL mới. Bản local hiện có vẫn giữ đường dẫn workspace đang mở; các bản clone mới dùng thư mục `shop-cau-long`.

| Nhánh | Thông tin đã biết |
|---|---|
| PhamNgocTan | Phạm Ngọc Tân, nhóm trưởng |
| NguyenHuuThanhTung | Thành viên; phần việc chưa phân công trong workflow |
| VoThiMyThuan | Thành viên; phần việc chưa phân công trong workflow |
| NguyenThiHang | Thành viên; phần việc chưa phân công trong workflow |
| TranDangNhuQuynh | Thành viên; phần việc chưa phân công trong workflow |
| NguyenThanhTam | Thành viên; phần việc chưa phân công trong workflow |

Không suy người đang thao tác là nhóm trưởng. Chỉ hỏi nhánh/danh tính khi cần cho thao tác Git được yêu cầu. Không tự phân công sáu người vào sáu module.

## Lịch sử kết nối local

Lần kiểm tra setup workflow ngày 18/12/2026: thư mục local chưa có `.git`. Không có commit, push hay hook Git nào được cài trong lần setup này. Kiểm tra lại hiện trạng trước mỗi thao tác; không coi remote trong README là bằng chứng local đã kết nối GitHub.

Sau đó, người dùng yêu cầu đưa bộ khung lên `main` để nhóm dùng chung. Thư mục local được kết nối với `origin` tại repo trên, nhánh `main` kế thừa commit ban đầu của remote. Đây là chỉ thị xuất bản bộ khung lần đầu, không thay quy tắc mặc định cho các nhiệm vụ sau. Sáu nhánh cá nhân không tự cập nhật theo `main`; thành viên cần fetch và merge `origin/main` theo README.

## Khi được yêu cầu đưa code lên GitHub

1. Đọc `git status`, nhánh và remote thực tế; xác định nhánh cá nhân của người giao việc. Nếu local chưa có Git, xác định cách kết nối/clone riêng mà vẫn giữ thay đổi local; không clone đè hoặc tự init như tác dụng phụ của review.
2. Kiểm tra scope và chạy check cần thiết. Review diff, cả file mới chưa được track.
3. Chọn đường dẫn stage cụ thể. Loại trừ `.env`, `.env.*` trừ `.env.example`, `vendor/`, `node_modules/`, `.tools/`, SQLite và file phụ `*.sqlite-wal`, `*.sqlite-shm`, log, key/token và thông tin bí mật. Kiểm tra cả file đã track; `.gitignore` không tự gỡ file đã track.
4. Chỉ commit/push/mở PR khi chỉ thị người dùng bao gồm hành động đó. Không tự force-push hay sửa lịch sử nhánh chung.
5. PR hướng vào `main` từ nhánh đã xác định; mô tả theo [.github/pull_request_template.md](../.github/pull_request_template.md). Người có quyền của nhóm review và quyết định merge.

Workflow này chưa cài GitHub branch protection, CI hoặc git hook và không khẳng định có cơ chế cưỡng chế ở server. Các luật trong tài liệu là hướng dẫn cho agent, các script là kiểm tra local được gọi chủ động.
