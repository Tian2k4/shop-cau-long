# Implementation Status: Task 06.07 · Nối đơn thật với thanh toán

ID: 2026-12-30-task-06-07-real-order-payment-flow-NguyenHuuThanhTung
Status: validation
Git: not_requested
Owner: Nguyễn Hữu Thanh Tùng
Last Updated: 2026-12-30

## Completed
- Đọc yêu cầu task 06.07 trong workbook và xác nhận lịch sử/cart đang có nhánh dữ liệu demo.
- Thêm hành động tạo Stripe Checkout Session từ order pending bằng endpoint Laravel hiện có.
- Gỡ nhánh tạo demo order khi checkout submit và thay bằng yêu cầu đăng nhập.
- Sửa màn lịch sử/chi tiết để hiển thị mã đơn, trạng thái và tổng tiền thật từ API.
- Sửa mapping task 06.04–06.07 trong integration contract.

## In Progress
- Không còn thay đổi code độc lập đang chờ; Stripe test E2E chưa chạy.

## Blocked
- Chưa chạy Stripe test E2E hoặc xác minh email trong Mailtrap sandbox; cần cấu hình test của nhóm.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Frontend build | PASS | `corepack pnpm build --configLoader runner` trong `frontend/`. |
| Notes consistency / approval gate | PASS | `scripts/notes-index.ps1 -Check` và `-Gate 2026-12-30-task-06-07-real-order-payment-flow-NguyenHuuThanhTung`. |
| Stripe / order end-to-end | NOT_RUN | Không có bằng chứng chạy với cấu hình test trong lượt này. |

## Deviations From Plan
- Không có.

## Decisions Made During Implementation
- Trang chi tiết đơn pending mở Checkout Session; nếu tạo Session thất bại, đơn vẫn lưu và có thể thử lại từ lịch sử.
- Guest không được tạo đơn demo; checkout đưa người dùng tới đăng nhập.

## Next Actions
- Xác nhận build và notes check.
- Thử flow bằng Stripe test, webhook và Mailtrap sandbox khi môi trường nhóm sẵn sàng.
