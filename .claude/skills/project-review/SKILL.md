---
name: project-review
description: Review thay đổi Shop bán đồ cầu lông theo phạm vi nhiệm vụ, quyết định của nhóm, yêu cầu giảng viên, dữ liệu và bằng chứng kiểm chứng.
---

# Review riêng của Shop bán đồ cầu lông

Đọc [AGENTS.md](../../../AGENTS.md), [coding-rules](../../../docs/coding-rules.md), proposal/plan/status liên quan và thay đổi thực tế; xem cả file mới. Không có Git thì so file và phạm vi trực tiếp, ghi giới hạn, không tự init repo.

Kiểm các điểm gắn với thay đổi:

- Hành vi có đúng yêu cầu và phạm vi? Có tự chọn frontend/DB hoặc làm chức năng chưa được giao?
- Quyết định cũ, nguồn duyệt và ghi chú Rejected/Overrides có được tôn trọng?
- Khi có nghiệp vụ: phân quyền server, username/password, OAuth Google/Facebook, Mailtrap, Stripe và chatbot dựa dữ liệu có theo yêu cầu? Chỉ review phần đã triển khai.
- APP_KEY, dữ liệu local và secret có được giữ đúng? Kiểm thử có gọi dịch vụ thật ngoài phạm vi?
- Tài liệu có khớp code? Tests/PASS có bằng chứng, phần chưa chạy có nêu rõ?

Finding nêu mức độ, file/dòng, tình huống gây lỗi và tác động cụ thể. Không nêu lỗi giả định ở chức năng chưa tồn tại. Việc đang triển khai: sửa lỗi trong phạm vi rồi kiểm lại phần bị ảnh hưởng. Nếu chỉ được giao review, báo finding trước, không tự sửa. Không có lỗi chặn thì ghi kết quả cùng giới hạn review.
