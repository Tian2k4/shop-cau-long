# Proposal: Đính chính đề tài thành Shop bán đồ cầu lông

## Metadata
ID: 2026-12-18-correct-badminton-topic-agent
Author: agent
Created: 2026-12-18
Status: approved
Area: README.md, AGENTS.md, docs, .claude/skills, app-web/.env.example, app-web/resources/views, scripts/check.ps1
Architecture Impact: Tên đề tài, mốc thời gian và hướng dẫn agent phải theo thông báo giảng viên mới cung cấp; không thay kiến trúc.
Overrides: 2026-12-18-agent-workflow-setup-agent
Related Bugs: none

## 1. Vấn đề
Người dùng xác nhận đã nhầm đề tài và yêu cầu sửa theo ảnh thông báo giảng viên.

## 2. Hiện trạng
Bộ khung đang mang tên đề tài trước đó. Ảnh mới ghi Shop bán đồ cầu lông, thời gian 08/01/2027, nộp source code và báo cáo PDF.

## 3. Mục tiêu và phạm vi
Đổi tên hiển thị, APP_NAME và tài liệu/skill hiện hành, sửa mốc thời gian. Overrides chỉ áp dụng thông tin đề tài và mốc thời gian trong note setup; giữ nguyên lịch sử và cơ chế workflow.

## 4. Giải pháp
Đồng bộ trang chào và HTTP check theo tên mới. Cập nhật README/AGENTS/skill, đổi tên repo GitHub và remote thành shop-cau-long theo yêu cầu tiếp theo; thư mục workspace đang mở giữ nguyên. APP_NAME local thay đổi riêng, giữ nguyên mọi cấu hình khác và APP_KEY.

## 5. Phương án khác
Không tạo lại Laravel hay sửa lịch sử note cũ vì bộ khung vẫn dùng được và cần giữ dấu vết đính chính.

## 6. Tác động
Backend vẫn PHP + Laravel; frontend ReactJS/VueJS và MySQL/PostgreSQL chưa chốt. Giữ Admin/User CRUD, username/password, Google/Facebook, Mailtrap, Stripe, chatbot trợ lý và cấm lấy source code trên mạng. Chưa thêm chức năng nghiệp vụ.

## 7. Rủi ro
Thành viên có bản clone cũ cần cập nhật remote. README hướng dẫn git remote set-url origin theo URL mới; giữ lịch sử, các nhánh và chế độ riêng tư của repo.

## 8. Kiểm chứng
HTTP 200 với heading mới; script check, PHPUnit và notes gate đạt. Đối chiếu cấu hình ngoài APP_NAME và SQLite bằng hash. Kiểm diff và link, đảm bảo thông tin cũ chỉ còn ở lịch sử hoặc tên kỹ thuật.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-18
Approval Source: Người dùng yêu cầu “bạn ơi có một sự nhầm lẫn nhầm dự án bạn sửa lại giúp tôi được không” và đính kèm ảnh thông báo Shop bán đồ cầu lông, thời gian 08/01/2027. Sau khi sửa local, người dùng yêu cầu “sửa rêpo github luôn đi bạn sửa tất cả lại đi”, cho phép đổi repo, cập nhật remote/link và xuất bản bản sửa lên main.
Comments: Không thay lựa chọn công nghệ chưa chốt. Đổi repo và push theo chỉ thị bổ sung đã có; giữ thư mục workspace hiện tại để phiên VS Code và cấu hình local tiếp tục hoạt động.
Scope of Rejection: -

## 10. Next Action
Kiểm chứng và xuất bản bản đính chính lên main của Tian2k4/shop-cau-long.
