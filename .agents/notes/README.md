# Bộ nhớ quyết định

- `proposed/<id>.md`: phương án và quyết định; giữ cả Approved/Rejected, không di chuyển file.
- `implemented/<id>/plan.md` và `status.md`: phạm vi, tiến độ và bằng chứng kiểm chứng.
- `bugs/BUG-<owner>-NNN-<slug>.md`: triệu chứng, nguyên nhân và kiểm chứng sửa lỗi.

Copy template trong từng thư mục. Giữ khóa máy đọc tiếng Anh và nội dung diễn giải tiếng Việt. Không tự ghi quyết định duyệt của người khi chưa có chỉ thị thật; xem [workflow](../../docs/workflow.md).

Từ thư mục gốc:

```powershell
rg -n -i 'tu-khoa' .agents/notes/proposed .agents/notes/implemented .agents/notes/bugs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Bugs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Gate <id>
```

Index được sinh khi chạy, không có bảng cần cập nhật tay. `-Gate` kiểm proposal Approved và nguồn duyệt; đây là check local, không tự cấp quyền triển khai hoặc Git. `-Check` kiểm tính nhất quán của note, không chứng minh code đã đúng.
