# Nhật ký bug

Copy `_TEMPLATE.md` thành `BUG-<owner>-NNN-<slug>.md`. NNN tăng theo owner, không tái sử dụng. Tra cứu triệu chứng trước khi debug; index sinh bằng `scripts/notes-index.ps1 -Bugs`.

Severity: `critical` (mất dữ liệu/lộ secret/lỗ hổng nghiêm trọng), `high` (luồng chính sai), `medium` (có cách né), `low` (lỗi nhỏ). Bug nghiêm trọng cần báo ngay, mô tả tác động đã xác nhận; không in secret vào báo cáo.

Status: `open | investigating | fix-in-progress | fixed | wont-fix | duplicate | invalid`. Chỉ fixed khi có bằng chứng kiểm chứng; duplicate ghi ID gốc, wont-fix/invalid ghi lý do. Không coi lỗi mạng trong sandbox là bug Laravel nếu chưa có bằng chứng.
