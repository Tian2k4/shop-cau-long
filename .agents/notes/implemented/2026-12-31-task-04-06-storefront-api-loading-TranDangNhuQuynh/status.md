# Implementation Status: Task 04.06 · Tích hợp API đọc sản phẩm

ID: 2026-12-31-task-04-06-storefront-api-loading-TranDangNhuQuynh
Status: blocked
Git: local_only
Owner: Trần Đặng Như Quỳnh
Last Updated: 2027-01-02

## Completed
- Đối chiếu Task 04.06 và contract; proposal endpoint được cập nhật Approved theo chỉ thị người dùng.
- Client gọi `/api/v1/categories`, `/api/v1/products` và `/api/v1/products/{id_or_slug}`.
- Product list serialize `q`, `category`, `min_price`, `max_price`, `sort`, `page` (và filter tồn kho `in_stock` đang có); price UI nghìn đồng được đổi sang VND.
- Loading, lỗi mạng/HTTP/payload, retry cho categories/list/detail; detail 404 có thông báo và nút quay lại.
- Không khởi tạo danh sách từ mock hoặc dùng mock thay khi API lỗi; có phân trang theo metadata response.
- Vite production build chạy thành công qua CLI trực tiếp.

## In Progress
- Chờ API Gói 03.03 để xác nhận response thực tế và dữ liệu PostgreSQL.

## Blocked
- Workspace chưa có public routes/controller cho API categories/products của 03.03; chưa thể chạy API/browser acceptance với dữ liệu PostgreSQL.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Vite production build | PASS | `node .\node_modules\vite\bin\vite.js build` trong `frontend/`; Vite 8.4.4 build thành công. |
| `pnpm build` | BLOCKED | pnpm không mở được operation lock tại user pnpm store do Access denied; dùng Vite CLI trực tiếp, không cài/thay dependency. |
| Live task board | BLOCKED | Google Sheet không truy cập được trong phiên; đã đối chiếu workbook local và dùng chỉ thị endpoint trực tiếp của người dùng. Không suy diễn trạng thái ngoài dữ liệu local. |
| Proposal gate | PASS | `notes-index.ps1 -Gate 2026-12-31-task-04-06-storefront-api-loading-TranDangNhuQuynh`. |
| Notes consistency | PASS | `notes-index.ps1 -Check`; 19 proposals, 0 bugs. |
| Static API/query/error review | PASS | Đã review client v1, query params, loading/retry, HTTP/network/payload errors và 404. |
| PostgreSQL API acceptance | BLOCKED | Public API 03.03 chưa có trong workspace. |
| Git whitespace check | PASS | `git diff --check`; không có lỗi whitespace (Git có cảnh báo line ending LF/CRLF ở `frontend/src/styles.css`). |

## Deviations From Plan
- `pnpm build` bị chặn bởi quyền truy cập operation lock của pnpm store; cùng Vite build đã PASS khi gọi binary cục bộ bằng Node.

## Decisions Made During Implementation
- URL chuẩn: `/api/v1/categories`, `/api/v1/products`, `/api/v1/products/{id_or_slug}`.
- Product list gửi `q`, `category`, `min_price`, `max_price`, `sort`, `page`; giữ `in_stock` filter sẵn có.
- Min/max UI nhập nghìn đồng; request gửi VND theo contract hiện được ghi nhận.
- Không fallback sang mock khi API lỗi.

## Next Actions
- Sau khi Gói 03 merge API lên `main`, chạy browser/API smoke test với PostgreSQL và xác nhận payload/pagination thực tế.



