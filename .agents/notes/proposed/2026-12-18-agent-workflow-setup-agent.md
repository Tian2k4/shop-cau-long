# Proposal: Tích hợp workflow hỗ trợ lập trình từ Godine

## Metadata
ID: 2026-12-18-agent-workflow-setup-agent
Author: agent
Created: 2026-12-18
Status: approved
Area: AGENTS.md, .claude/skills, .agents/notes, docs, scripts
Architecture Impact: README.md và docs/workflow.md mô tả cách dùng trợ lý; không thay kiến trúc Laravel.
Overrides: none
Related Bugs: none

## 1. Vấn đề
Nhóm muốn dùng workflow agent tương tự dự án Godine để tiếp tục phát triển Shop xe đạp.

## 2. Hiện trạng
Đã đọc workflow, hướng dẫn agent, bốn skill và template note từ thư mục Godine do người dùng cung cấp. Shop xe đạp dùng Laravel/Blade/SQLite cho trang chào; thư mục local chưa có Git. Không sao chép dữ liệu, secret hoặc code nghiệp vụ của Godine.

## 3. Mục tiêu và phạm vi
Tích hợp luật chung, bốn skill, bộ nhớ quyết định và script kiểm tra local. Giữ phạm vi bộ khung; chưa làm chức năng bán hàng hay chọn frontend/cơ sở dữ liệu chính thức.

## 4. Giải pháp
AGENTS.md làm nguồn chung, CLAUDE.md trỏ về đó; bốn skill trong .claude/skills. Note ở .agents/notes, script PowerShell sinh index/kiểm duyệt và kiểm Laravel. Có template PR để dùng khi người yêu cầu sau này.

## 5. Phương án khác
Sao chép nguyên bộ Godine sẽ mang theo giả định FastAPI/Next.js/n8n/GitLab và tự push. Chọn điều chỉnh cho Laravel/PowerShell/GitHub và quyền hạn hiện tại.

## 6. Tác động
Thêm hướng dẫn, template và script phát triển; cập nhật README. Không thêm package hoặc route, không sửa .env, APP_KEY hoặc database local.

## 7. Rủi ro
Agent khác có thể không tự nạp skill nên AGENTS.md chỉ rõ cách đọc trực tiếp. Luật trong tài liệu và check chủ động không phải cơ chế cưỡng chế ở GitHub. Không cài git hook/CI trong lần này.

## 8. Kiểm chứng
Chạy check Laravel và HTTP, kiểm gate với note Approved/Pending và note thiếu nguồn duyệt, kiểm link và frontmatter skill. Ghi kết quả thật vào status.

## 9. Human Review
Decision: Approved
Reviewer: user (chat), chưa xác định danh tính thành viên
Review Date: 2026-12-18
Approval Source: Người dùng yêu cầu “ok tích hợp vào dự án này giúp tôi”, rồi cung cấp đường dẫn Godine để đối chiếu. Agent ghi lại chỉ thị triển khai đã có; không thay mặt người dùng chốt công nghệ/nghiệp vụ.
Comments: Giữ chỉ thị trước đó: chưa code chức năng đồ án, chưa commit hoặc push.
Scope of Rejection: -

## 10. Next Action
Triển khai và kiểm chứng workflow local theo plan cùng ID.
