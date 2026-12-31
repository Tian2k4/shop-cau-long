# Implementation Status: Đăng nhập và phân quyền theo task 02

ID: 2026-12-26-auth-role-nguyenthihang
Status: in_progress
Git: local_only
Owner: Nguyễn Thị Hằng
Last Updated: 2026-12-31

## Completed
- Đọc task 02.01–02.08 từ workbook được người dùng đính kèm.
- Người dùng chốt username/password và API prefix `/api/v1/auth/...`.
- Kiểm tra nhánh Hằng sạch tracked changes, fast-forward `origin/main` (12 commits); giữ thư mục local bootstrap riêng.
- Ghi proposal đã duyệt và plan.
- Thêm Sanctum/Socialite, users migration, bearer auth, role middleware, OAuth routes/callback và demo seeder được bảo vệ bằng cấu hình local.
- Thêm React login/register, OAuth callback, token client, 401/logout handling và tài liệu tích hợp.
- Rà soát lại theo workbook (`02 Đăng nhập` 02.01–02.08 và `CSDL & API Contract`):
  - Bổ sung cột `avatar` (nullable, validated `http`/`https` URL tối đa 2048 ký tự) vào migration `users`, model `User`, payload API và `OAuthController`.
  - Chuẩn hóa lowercase cho `email` khi đăng ký và OAuth callback (tránh trùng email phân biệt hoa/thường trên PostgreSQL).
  - Xử lý rõ luồng hủy OAuth (`?error=...` -> `/oauth/callback?error=oauth_cancelled`) trên backend và thông báo tiếng Việt trên frontend.
  - Chuyển closure `/api/v1/admin/session` sang `AuthController::adminSession` để giữ logic trong controller.
  - Nối nút biểu tượng tài khoản trên header (`frontend/src/main.jsx`) sang `/login` thay cho thông báo giữ chỗ.
- Mở rộng `AuthTest` lên đầy đủ các ca kiểm thử 02.08 (đăng ký trùng/leo quyền, user OAuth-only không đăng nhập mật khẩu, Google OAuth, Facebook OAuth + avatar, hủy OAuth giữa chừng, không tự động liên kết email đã tồn tại).

- Sửa lỗi trả `500 Route [login] not defined` khi gọi API bảo vệ không kèm header `Accept: application/json` (`redirectGuestsTo` trong `app-web/bootstrap/app.php`).
- Sửa `scripts/check.ps1` tự nạp `pdo_sqlite`/`sqlite3` tạm cho PHPUnit khi `php.ini` mặc định chưa bật (giống cách `bootstrap.ps1` nạp `zip`).
- Tắt tiến trình cũ từ worktree `.run-main` đang chiếm cổng `8000`/`5173` và xác minh đúng cặp server nhánh `NguyenThiHang`.
- Bổ sung thông báo tiếng Việt cho register/login (`alpha_dash:ascii` + kiểm lỗi ngay dưới từng ô nhập trên React, thêm gợi ý/placeholder username không nhập email).
- Bổ sung hướng dẫn cấu hình Google Cloud Console, Meta Developers (Development Mode + 6 tester) và checklist demo 02.08 vào `docs/02-auth-integration.md`.
- Bổ sung edge-case tests cho OAuth cancel Facebook, provider không hỗ trợ (`404`), avatar sai scheme (`javascript:`), user OAuth quay lại cập nhật avatar không tạo bản ghi trùng, và email rỗng (`verified_email_required`).
- Rà soát bàn giao ngày 26/12/2026: làm rõ thông báo email đã có tài khoản để không hứa hẹn tính năng liên kết OAuth chưa triển khai.

## In Progress
- OAuth live Google/Facebook chưa xác minh vì chưa có credentials và callback test.
- Middleware role cùng `/api/v1/admin/session` đã kiểm tra 401/403; cần gắn vào các API CRUD Admin khi gói 03 tích hợp.
- Chờ review task 02 qua PR.

## Blocked
- OAuth live verification cần OAuth client IDs/secrets và callback registration từ nhóm; mock tests và unconfigured fallback redirect đã qua kiểm tra.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| `git merge-base --is-ancestor HEAD origin/main` trước fast-forward | PASS | Nhánh Hằng là ancestor trực tiếp của origin/main; fast-forward hoàn tất. |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1` | PASS | PHP syntax 39 files; Composer valid; 20/20 tests, 90 assertions (`1132 ms`); notes consistency (8 proposals, 0 bugs). |
| Pint `--test` trên 16 file PHP sửa đổi/mới | PASS | `{"tool":"pint","result":"passed"}`. |
| `git diff --check` | PASS | Không có lỗi whitespace hay conflict marker. |
| Quét secret trên 28 file task 02 sẵn sàng stage | PASS | Không phát hiện password/token/secret. |
| `corepack pnpm build` | PASS | Vite build hoàn tất (19 modules, 341 ms). |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1` (chạy lại 26/12/2026) | PASS | PHP syntax 39 files; Composer valid; 20/20 tests, 90 assertions; notes consistency pass. |
| `corepack pnpm build` tại `frontend/` (chạy lại 26/12/2026) | PASS | Vite build hoàn tất (19 modules, 364 ms). |
| Đồng bộ `origin/main` ngày 31/12/2026 | PASS | Giữ route giỏ/đơn và giao diện mới từ main; giải quyết conflict `routes/api.php` và `frontend/src/main.jsx` theo bản main đã có Auth. |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1` sau đồng bộ main | PASS | 49 file PHP syntax; Composer valid; 22/22 tests, 111 assertions; notes consistency (16 proposals, 0 bugs). |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1 -Check` sau đồng bộ main | PASS | 16 proposals, 0 bugs. |
| `corepack pnpm build` tại `frontend/` sau đồng bộ main | PASS | Vite build hoàn tất (23 modules, 356 ms). |
| `php artisan route:list --path=api/v1` | PASS | Hiện 7 route API auth/admin/OAuth; `admin/session` trỏ tới `AuthController@adminSession`. |
| `php artisan route:list --path=api/v1/auth/oauth` | PASS | Có redirect và callback route OAuth cho provider được whitelist trong controller (Google/Facebook). |
| PostgreSQL migration & health live (`http://127.0.0.1:5173/api/health`) | PASS | `shop-cau-long-postgres-1` healthy (`127.0.0.1:5433`), đủ 5 migrations và cột `users.avatar`; `/api/health` trả `200 {"status":"ok","database":"connected"}`. |
| API bảo vệ không kèm `Accept: application/json` | PASS | `/api/v1/admin/session` và `/api/v1/auth/me` đều trả `401 {"message":"Unauthenticated."}` (trước khi sửa trả `500`). |
| Smoke test auth end-to-end trên PostgreSQL thật (qua proxy `5173` → `8000`) | PASS | Register → `/me` → `/admin/session` (`403`) → logout → token cũ (`401`); đã xóa user test tạm. Đã seed và kiểm `demo-admin` (`/admin/session` `200`), `demo-user` (`/admin/session` `403`), và OAuth unconfigured fallback (`302`). |
| Google/Facebook live OAuth | NOT_RUN | Chưa có client credentials; mock Google/Facebook callback và cancel đã qua test. |

## Deviations From Plan
- Không có.

## Decisions Made During Implementation
- Usernames và email được chuẩn hóa lowercase khi đăng ký/đăng nhập/OAuth.
- Demo accounts chỉ được seed nếu local `.env` có `AUTH_DEMO_PASSWORD`; production bỏ qua demo seed.
- OAuth email trùng tài khoản mật khẩu không tự động liên kết; callback báo yêu cầu liên kết an toàn (`account_link_required`).
- OAuth hủy giữa chừng (`?error=...`) chuyển hướng an toàn về `/oauth/callback?error=oauth_cancelled`.
- `app-web/config/cors.php` giữ nguyên phạm vi `api/health` (`GET, HEAD`) để không làm fail `HealthCorsTest`; môi trường local React gọi `/api/v1/...` qua Vite proxy trong `frontend/vite.config.js`. Nếu triển khai khác origin không qua proxy cần phối hợp gói 01.

## Next Actions
- Điền `GOOGLE_CLIENT_ID`/`SECRET` và `FACEBOOK_CLIENT_ID`/`SECRET` vào `app-web/.env` khi nhóm có ứng dụng thử nghiệm để kiểm tra OAuth live.
- Tạo PR `NguyenThiHang` → `main`; chờ nhóm review.
- Gắn `role:admin` vào API CRUD khi gói 03 tích hợp.
