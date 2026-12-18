# Implementation Plan: Agent workflow

ID: 2026-12-18-agent-workflow-setup-agent
Proposal: .agents/notes/proposed/2026-12-18-agent-workflow-setup-agent.md
Owner: agent

## Mục tiêu
Dùng lại cơ chế proposal/nguồn duyệt/plan/status/bug của Godine, phù hợp công nghệ và quyền hạn của Shop xe đạp.

## In Scope
- AGENTS.md, CLAUDE.md: nguồn hướng dẫn và điểm vào cho trợ lý.
- .claude/skills/: bốn skill của workflow.
- .agents/notes/: template, hướng dẫn và note setup hiện tại.
- docs/workflow.md, docs/coding-rules.md, docs/git-workflow.md: quy trình theo dự án.
- scripts/check.ps1, scripts/notes-index.ps1: kiểm Laravel, HTTP và note.
- .github/pull_request_template.md, README.md: bàn giao và cách sử dụng.

## Out of Scope
- app-web/: không sửa nghiệp vụ, stack hoặc cấu hình.
- Không sửa Godine nguồn; không mang credential/note lịch sử sang repo này.
- Không cài dependency, service agent, git hook, CI; không init/commit/push/merge.

## Các bước
1. Đối chiếu workflow/skill/template của Godine và yêu cầu nhóm.
2. Viết hướng dẫn và skill đã điều chỉnh.
3. Viết script PowerShell và mẫu note/PR.
4. Kiểm trường hợp hợp lệ và lỗi của gate/index, link/skill, Laravel và HTTP.
5. Review, cập nhật status và bàn giao bằng tiếng Việt.

## Validation
- scripts/notes-index.ps1 -Check và -Gate cho ID setup: PASS.
- Fixture tạm: Pending không được qua gate; thiếu nguồn duyệt, implementation mồ côi, ID sai bị phát hiện; index bug hợp lệ được đọc.
- scripts/check.ps1 -CheckHttp: cú pháp PHP, Composer validate, PHPUnit và heading HTTP đều đạt.
- Kiểm cú pháp PowerShell, link Markdown local và frontmatter của bốn skill.
- So hash .env và SQLite trước/sau kiểm tra để xác nhận giữ nguyên.

## Dữ liệu / API / cấu hình
Không thay đổi. Script check chỉ kiểm local, PHPUnit dùng SQLite in-memory theo cấu hình có sẵn.

## Rollback
Gỡ có chọn lọc các file workflow thêm trong plan và phần Agent workflow của README. Giữ nguyên thay đổi trang chào/bootstrap/composer.lock từ nhiệm vụ trước và dữ liệu local. Không reset hoặc xóa cả dự án.
