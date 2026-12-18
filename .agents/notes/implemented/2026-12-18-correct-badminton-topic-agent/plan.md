# Implementation Plan: Đính chính đề tài cầu lông

ID: 2026-12-18-correct-badminton-topic-agent
Proposal: .agents/notes/proposed/2026-12-18-correct-badminton-topic-agent.md
Owner: agent

## Mục tiêu
Bộ khung và hướng dẫn hiện hành dùng đề tài Shop bán đồ cầu lông, mốc thời gian 08/01/2027 theo ảnh giảng viên.

## In Scope
- AGENTS.md, README.md, docs/workflow.md, docs/git-workflow.md, .claude/skills/: thông tin hiện hành và hướng dẫn agent.
- app-web/resources/views/welcome.blade.php, app-web/.env.example, APP_NAME trong .env local: tên ứng dụng.
- scripts/check.ps1: kiểm đúng heading mới.
- .agents/notes/: note đính chính, giữ note lịch sử.
- Theo chỉ thị bổ sung: đổi tên/mô tả repo GitHub thành shop-cau-long, cập nhật origin và link, commit/push main.

## Out of Scope
- Không đổi thư mục workspace đang mở, các nhánh cá nhân, dependency, frontend hoặc database.
- Không triển khai nghiệp vụ; giữ APP_KEY và SQLite local.

## Các bước
1. Đọc thông báo và tìm thông tin cũ trong source/tài liệu.
2. Sửa thông tin hiện hành và APP_NAME; ghi quyết định thay thế.
3. Kiểm Laravel, HTTP, note, cấu hình và diff; bàn giao local.
4. Theo yêu cầu bổ sung: đổi repo/remote/link, kiểm lại file chia sẻ, commit/push main và xác nhận SHA remote.

## Validation
- scripts/check.ps1 -CheckHttp: PHP, Composer, PHPUnit, note và HTTP đạt.
- scripts/notes-index.ps1 -Gate 2026-12-18-correct-badminton-topic-agent: đạt.
- Hash cấu hình ngoài APP_NAME và SQLite giữ nguyên; diff không có secret hoặc thay đổi ngoài phạm vi.
- PowerShell parser, link và frontmatter skill hợp lệ; tên cũ chỉ còn trong note lịch sử và đường dẫn repo kỹ thuật.

## Dữ liệu / API / cấu hình
Chỉ APP_NAME đổi thành Shop ban do cau long; không thêm endpoint hoặc bảng.

## Rollback
Hoàn tác có chọn lọc diff đính chính và APP_NAME theo git diff; không reset dữ liệu hoặc thay APP_KEY.
