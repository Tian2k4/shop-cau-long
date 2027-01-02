# Implementation Status: Task 04.07 · Nối nút thêm giỏ với API Gói 05

ID: 2027-01-02-task-04-07-cart-api-TranDangNhuQuynh
Status: validation
Git: local_only
Owner: Trần Đặng Như Quỳnh
Last Updated: 2027-01-02

## Completed
- Đối chiếu Task 04.07, route/controller cart hiện có và login return URL.
- Proposal Approved từ chỉ thị trực tiếp “làm task 4.07”.
- Nút thêm giỏ yêu cầu token; khi chưa đăng nhập chuyển tới login và giữ path/query/hash hiện tại.
- Khi có token, POST đúng database product ID và số lượng tới `/api/cart/items`; map cart response vào state và đặt CartPage sang chế độ live.
- Lỗi API hiển thị thông báo; thiếu database ID không fallback sang demo cart.
- CartPage giữ demo notice mặc định cho preview nhưng ẩn notice và bỏ nhãn `(demo)` sau khi nhận cart response thật.

## In Progress
- Chờ browser/API smoke check với DB hoạt động và tài khoản có token.

## Blocked
- `/api/health` ở môi trường local báo database unavailable; chưa thể xác nhận cart persistence trên PostgreSQL trong browser.
- Live Google Sheet không truy cập được trong phiên; đã ghi nhận trạng thái dependency từ workbook local, không suy diễn trạng thái mới.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Proposal gate | PASS | `notes-index.ps1 -Gate 2027-01-02-task-04-07-cart-api-TranDangNhuQuynh`. |
| Vite build | PASS | `node ./frontend/node_modules/vite/bin/vite.js build frontend`; Vite build thành công. |
| Static cart/auth review | PASS | Xác nhận login return, POST path/body, response mapping, API error path và không fallback demo. |
| Browser cart persistence | BLOCKED | Database health hiện unavailable; chưa xác minh POST/GET cart với token và PostgreSQL. |
| Notes consistency | PASS | `notes-index.ps1 -Check`; 28 proposals, 7 bugs. |
| Git whitespace check | PASS | `git diff --check`; không có lỗi whitespace, chỉ có cảnh báo LF/CRLF ở `frontend/src/main.jsx`. |

## Deviations From Plan
- Chưa có.

## Decisions Made During Implementation
- Sản phẩm storefront không được fallback sang demo cart khi thiếu token hoặc database ID.
- Login return URL là path/query/hash hiện tại; thao tác add không tự gửi lại sau login.

## Next Actions
- Khi PostgreSQL hoạt động và có tài khoản đăng nhập, xác nhận thêm product/số lượng rồi mở `/cart` để kiểm persistence.
