# Quy tắc cho AI agent — Shop bán đồ cầu lông, Nhóm 6767

Đây là nguồn hướng dẫn chung cho Codex, Claude Code và các trợ lý lập trình làm việc trong repo. Yêu cầu trực tiếp của người dùng trong phiên làm việc được ưu tiên. Tài liệu viết tiếng Việt; tên file, hàm, biến và khóa trạng thái dùng tiếng Anh.

## Bối cảnh cần đọc

- [README.md](README.md), [bootstrap.ps1](bootstrap.ps1), [composer.json](app-web/composer.json) trước khi sửa mã.
- [Workflow](docs/workflow.md), [quy tắc code](docs/coding-rules.md), [nhóm và Git](docs/git-workflow.md).
- [Bộ nhớ quyết định](.agents/notes/README.md): tìm proposal, implementation và bug liên quan trước khi đề xuất hoặc sửa lỗi.

## Phạm vi và các quyết định hiện tại

- Đề tài đúng: Shop bán đồ cầu lông, nhóm trưởng Phạm Ngọc Tân. Mốc thời gian giảng viên công bố: 08/01/2027; nộp source code và báo cáo PDF.
- [Quyết định sửa đề tài](.agents/notes/proposed/2026-12-18-correct-badminton-topic-agent.md) thay thông tin đề tài và ngày cũ. Note cũ giữ làm lịch sử; không dùng chúng để khôi phục đề tài sai. Repo GitHub đã đổi thành `Tian2k4/shop-cau-long` theo chỉ thị người dùng; bản local hiện tại giữ đường dẫn workspace đang mở. Dùng URL mới khi clone/push.
- Backend PHP + Laravel 13, mã nằm trong `app-web/`. Windows + VS Code; PHP tại `D:\xampp\php\php.exe`, Composer tại `.tools/composer.phar`.
- ReactJS hoặc VueJS và MySQL hoặc PostgreSQL chưa chốt: hỏi nhóm trước khi tích hợp. Blade và SQLite chỉ dùng cho trang chào local.
- Chức năng dự kiến: Admin/User và CRUD theo quyền, username/password + Google/Facebook, Mailtrap, Stripe, chatbot dựa trên dữ liệu cửa hàng. Phạm vi CRUD của User chưa chốt.
- Hiện chỉ hoàn thiện bộ khung và workflow hỗ trợ phát triển. Chỉ triển khai chức năng nghiệp vụ khi người dùng giao việc tương ứng.
- Thông báo giảng viên cấm lấy source code trên mạng cho đồ án; thành viên cần hiểu phần mình làm để trình bày và demo.

## Cách nhận và thực hiện công việc

1. Đọc yêu cầu, mã liên quan, quyết định cũ và bug. Phân biệt yêu cầu đã chốt với lựa chọn còn thiếu.
2. Việc có quyết định kiến trúc/nghiệp vụ chưa chốt: dùng `write-proposal`, ghi phương án và chờ người quyết phần đó; vẫn làm phần độc lập đã được giao.
3. Việc nhiều bước đã được người dùng yêu cầu triển khai rõ ràng: ghi proposal và nguồn chỉ thị, tạo plan/status rồi làm luôn trong phạm vi đó. Không hỏi duyệt lại cùng một việc. Sửa nhỏ có thể làm trực tiếp, không bắt buộc tạo note.
4. Dùng `build-implementation` để theo dõi triển khai; cập nhật trạng thái theo bằng chứng. Dùng `project-review` trước bàn giao thay đổi có mã hoặc cấu hình thực thi.
5. Báo bằng tiếng Việt: hành vi thay đổi, file chính, kiểm tra đã chạy và phần còn thiếu. Không ghi test PASS khi chưa chạy.

## Quyền hạn

- Giữ APP_KEY hiện tại. Không in nội dung `.env`, token hoặc thông tin bí mật vào log/note.
- Giữ HTTPS, kiểm tra chứng chỉ và các kiểm tra bảo mật của Composer. Không lách lỗi bằng cách tắt kiểm tra.
- Không tự commit, push, mở PR hoặc merge. `review-pr` mặc định chỉ kiểm tra và soạn nội dung local; thao tác Git ghi cần chỉ thị tương ứng của người dùng.
- Kiểm tra Git thực tế; không tự `git init`, clone đè hoặc gắn remote khi chưa được yêu cầu. Không suy danh tính người dùng từ `git config`.
- Không sửa hướng dẫn/quyết định đã chốt như tác dụng phụ. Yêu cầu thay đổi workflow của người dùng cho phép sửa các file workflow liên quan.
- Không tự chọn nhà cung cấp chatbot, tạo tài khoản, gửi email thật hay thanh toán thật. Test tích hợp dùng fake/mock hoặc môi trường thử nghiệm được giao.

## Skill trong repo

Claude Code dùng `.claude/skills/`. Với Codex và agent khác, đọc trực tiếp file tương ứng khi cần; không giả định công cụ tự cài hay tự nạp bốn skill này.

| Tình huống | Skill |
|---|---|
| Phân tích và soạn quyết định mới | [.claude/skills/write-proposal/SKILL.md](.claude/skills/write-proposal/SKILL.md) |
| Triển khai hoặc tiếp tục việc đã được giao | [.claude/skills/build-implementation/SKILL.md](.claude/skills/build-implementation/SKILL.md) |
| Soát thay đổi theo yêu cầu dự án | [.claude/skills/project-review/SKILL.md](.claude/skills/project-review/SKILL.md) |
| Chuẩn bị bàn giao/PR, Git khi được yêu cầu | [.claude/skills/review-pr/SKILL.md](.claude/skills/review-pr/SKILL.md) |

## Lệnh kiểm tra

Từ thư mục gốc:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check
```

`check.ps1` không cài thư viện, không khởi động server, không build frontend, không chạy migration. Thêm `-CheckHttp` khi server local đã chạy để kiểm trang chào. Kiểm định dạng PHP khi có thay đổi PHP: chạy Pint với `--test` trên file đã sửa, không tự format cả repo.
