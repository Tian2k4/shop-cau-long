---
name: build-implementation
description: Triển khai hoặc tiếp tục nhiệm vụ Shop bán đồ cầu lông đã được người dùng giao, giữ plan/status và kiểm chứng Laravel trong phạm vi được duyệt.
---

# Triển khai

Đọc [AGENTS.md](../../../AGENTS.md), [workflow](../../../docs/workflow.md), proposal và plan/status hiện có. Với nhiệm vụ có note, dùng `scripts/notes-index.ps1 -Gate <id>` để kiểm nguồn duyệt. Chỉ thị triển khai đã có trong chat được ghi lại theo workflow, không hỏi duyệt lại cùng phạm vi.

Copy template plan/status nếu chưa có; không ghi đè tiến độ cũ. Ghi In Scope, Out of Scope, các bước và kiểm tra phù hợp. Dùng PHP XAMPP và Composer sẵn có, không tự cài stack mới.

Triển khai phần đã được giao; giữ trạng thái `in_progress`, `blocked`, `validation` theo thực tế. Ghi lệch plan có ý nghĩa và bug thật. Khi bị chặn một phần, tiếp tục phần độc lập đã được phép.

Kiểm code theo `docs/coding-rules.md`; dùng `scripts/check.ps1` hoặc test liên quan. Test không gọi Mailtrap/Stripe/OAuth/LLM thật mặc định. Đọc skill `project-review` trước bàn giao; completed khi nghiệm thu local đạt, ghi trạng thái Git riêng. Không tự commit/push, mở PR hay merge.
