# Implementation Status: Hợp đồng tích hợp task 06.01

ID: 2026-12-24-task-06-01-payment-contract-agent
Status: completed
Git: committed
Owner: Nguyễn Hữu Thanh Tùng
Last Updated: 2026-12-24

## Completed
- Đối chiếu tab 06 và CSDL & API Contract; xác định trường đơn, endpoint và điểm còn cần 05 xác nhận.
- Ghi đơn mẫu JSON và quy tắc tiền/trạng thái trong tài liệu task.
- Thêm tên biến Stripe test/Mailtrap sandbox rỗng vào `.env.example`.
- Đồng bộ tài liệu với UI mock Task 05 sau khi pull: ánh xạ `id`/`createdAt`/item fields sang response API và nêu rõ `total` phía trình duyệt không đáng tin cậy.

## In Progress
- Không có.

## Blocked
- Không có trong phạm vi task 06.01. Gói 05 có thể đối chiếu enum khi ghép tích hợp.
- Không có credential sandbox được cung cấp; task chỉ yêu cầu ghi cấu hình/đơn mẫu, nên chưa dùng dịch vụ.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Đối chiếu workbook, hợp đồng và Task 05 | PASS | Task 05 UI/mock dùng `pending_payment`; chưa có API/backend, được ghi rõ trong hợp đồng |
| JSON mẫu và placeholder | PASS | JSON mẫu dùng `DEMO-2026-001`, khớp mã hiển thị trong mock; placeholder credential để trống |
| Notes index | PASS | `scripts/notes-index.ps1 -Check` sau khi proposal được duyệt theo chỉ thị người dùng |
| Project check | BLOCKED | `scripts/check.ps1` báo PHP không có trong PATH hoặc `D:\xampp\php\php.exe` |
| Git whitespace | PASS | `git diff --check` |

## Deviations From Plan
- Hợp đồng cập nhật theo bản xem trước Task 05; backend/API chưa tồn tại nên chưa thể đối chiếu response thực.

## Decisions Made During Implementation
- Giữ `pending_payment` vì UI mock Task 05 đang dùng đúng trạng thái này.
- `payment_status=unpaid` là trường thuộc hợp đồng backend, mock Task 05 chưa có.
- Không dùng `total` frontend làm nguồn số tiền thanh toán.
- Currency Stripe là `vnd`, số tiền VND truyền số nguyên không nhân 100, theo workbook.

## Next Actions
- Dùng mapping khi gói 05 nối API thật; giữ `order_code` ổn định và tính `total_amount` ở backend.
- Chạy `scripts/check.ps1` khi PHP có sẵn trong môi trường.
