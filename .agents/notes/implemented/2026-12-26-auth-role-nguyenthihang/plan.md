# Implementation Plan: Đăng nhập và phân quyền theo task 02

ID: 2026-12-26-auth-role-nguyenthihang
Proposal: .agents/notes/proposed/2026-12-26-auth-role-nguyenthihang.md
Owner: Nguyễn Thị Hằng

## Mục tiêu
Hoàn thiện xác thực username/password, role Admin/User và OAuth Google/Facebook trên hợp đồng `/api/v1/auth/...`, cùng giao diện React và bằng chứng test.

## In Scope
- `app-web/composer.json`, `composer.lock`: Sanctum và Socialite.
- `app-web/app/`, `bootstrap/app.php`, `routes/api.php`: auth endpoints, role middleware, provider redirect/callback.
- `app-web/database/`: users migration, factory/seeder cho tài khoản demo không chứa credential cố định trong Git.
- `app-web/config/services.php`, `.env.example`: OAuth config placeholders.
- `app-web/tests/`: API auth, role và OAuth mock cases.
- `frontend/src/`: login/register screens, token client, callback/logout handling.
- Notes plan/status và tài liệu tích hợp task 02.

## Out of Scope
- CRUD sản phẩm, cart/order, payment, email thật.
- Tạo hoặc cấu hình tài khoản Google/Facebook thật; live OAuth verification khi chưa có credentials.
- Commit, push, PR, merge.

## Các bước
1. Chốt contract theo task 02 và CSDL/API Contract: username login, roles, Bearer, `/api/v1/auth/...`.
2. Thêm migration/model/factory/seeder và Sanctum/Socialite dependencies.
3. Implement register/login/me/logout, validation, token revocation, role middleware và protected admin probe.
4. Implement OAuth redirect/callback/error flow cho Google/Facebook.
5. Add React auth screens/client/callback and role-aware state.
6. Add automated auth/role/OAuth tests and integration instructions.
7. Run Pint test, Laravel tests, frontend build, scripts/check and review; record actual evidence.

## Validation
- `php artisan test --filter=Auth` (SQLite in-memory).
- `vendor/bin/pint --test <changed PHP files>`.
- `corepack pnpm build` in `frontend/`.
- `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1` and notes index check.
- PostgreSQL migration/health only when Docker is available; no destructive migration/reset.

## Dữ liệu / API / cấu hình
Adds username/role/provider/provider_id and Sanctum tokens. Routes use `/api/v1/auth/...`. Provider secrets stay in local `.env`, never source control.

## Rollback
Revert only task 02 source and note changes; retain local `.env` and database. Do not run destructive down/reset against local data.
