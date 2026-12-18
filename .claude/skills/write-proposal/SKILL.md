---
name: write-proposal
description: Phân tích thay đổi nhiều bước hoặc lựa chọn kiến trúc/nghiệp vụ của Shop bán đồ cầu lông và lưu proposal cùng nguồn quyết định trước khi triển khai.
---

# Viết proposal

Đọc [AGENTS.md](../../../AGENTS.md), [workflow](../../../docs/workflow.md), yêu cầu và mã liên quan. Tìm proposal, implementation và bug theo chủ đề trong `.agents/notes/`, gồm cả quyết định bị bác.

Copy `.agents/notes/proposed/_TEMPLATE.md` thành ID mới `yyyy-mm-dd-<slug>-<owner>`; dùng owner `agent` nếu chưa được cung cấp danh tính. Nêu phạm vi, phương án, Architecture Impact và cách nghiệm thu, dựa trên code thực tế.

Giữ `Decision: Pending` khi nhóm cần quyết định. Nếu người đã giao triển khai rõ ràng trong chat, ghi đúng câu chỉ thị ở Approval Source, ghi Reviewer theo danh tính thật đã biết hoặc `user (chat)`, cập nhật Approved và tiếp tục; không bắt người duyệt lại. Không dùng im lặng hoặc ý kiến của agent làm nguồn duyệt.

Quyết định mới thay quyết định cũ có `Overrides: <id>` và lý do. Không chọn React/Vue, MySQL/PostgreSQL hoặc phạm vi CRUD của User thay nhóm. Chạy `scripts/notes-index.ps1 -Check` trước bàn giao note.
