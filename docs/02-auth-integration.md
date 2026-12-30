# Task 02 · Đăng nhập và phân quyền

## API contract

All auth endpoints are under `/api/v1/auth` and return JSON. Registration and login return `user`, `access_token`, and `token_type: Bearer`.

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public; username/password |
| GET | `/api/v1/auth/me` | Bearer token |
| POST | `/api/v1/auth/logout` | Bearer token; revokes current token |
| GET | `/api/v1/auth/oauth/{google|facebook}/redirect` | Browser redirect |
| GET | `/api/v1/auth/oauth/{google|facebook}/callback` | Provider callback |
| GET | `/api/v1/admin/session` | Admin Bearer token; permission integration probe |

Invalid credentials return 401; unauthenticated protected requests return 401; an authenticated non-admin requesting an admin endpoint returns 403. Registration validation returns 422. Token is stored in browser sessionStorage and sent as `Authorization: Bearer ...`.

## Roles and user fields

`users` has unique `username`, unique `email`, `role` (`admin` or `user`), and nullable `provider`, `provider_id`, and `avatar` (validated `http`/`https` URL, max 2048 chars) for OAuth. Password is nullable only to support OAuth-only accounts and is always hashed when present. New public registrations normalize `username` and `email` to lowercase and always receive `user` role.

The demo seeder creates `demo-admin` (role `admin`) and `demo-user` (role `user`) with the same password only when `AUTH_DEMO_PASSWORD` is set in local `.env`. Never put that value in Git. A production environment skips demo accounts. After setting the local value, run `php artisan db:seed` in `app-web/`.

## OAuth local configuration

Set provider credentials locally in `app-web/.env` and register callbacks exactly as configured:

- Google: `http://127.0.0.1:8000/api/v1/auth/oauth/google/callback`
- Facebook: `http://127.0.0.1:8000/api/v1/auth/oauth/facebook/callback`

### Google Cloud Console (task 02.06)
1. Create a test project and configure OAuth consent screen (External, Testing mode; add team emails as Test users).
2. Create an **OAuth client ID** (Web application) with authorized redirect URI `http://127.0.0.1:8000/api/v1/auth/oauth/google/callback`.
3. Copy Client ID / Client Secret into local `app-web/.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`), then run `php artisan config:clear`.

### Meta Developers / Facebook (task 02.07)
1. Create a Facebook App kept in **Development Mode** (no App Review needed for team testing).
2. Add **Facebook Login**, set Valid OAuth Redirect URI to `http://127.0.0.1:8000/api/v1/auth/oauth/facebook/callback`.
3. Add all 6 team accounts as **Testers** under App Roles.
4. Copy App ID / App Secret into local `app-web/.env` (`FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`), then run `php artisan config:clear`.

Use a provider test/development application. Automated tests mock or cover the unconfigured-provider path; they do not contact Google/Facebook. If the user cancels at the provider (`?error=...`), the callback redirects back to `/oauth/callback?error=oauth_cancelled`. An email already attached to a password account is not silently linked (`error=account_link_required`), avoiding account takeover through an unverified provider email.

## Demo checklist (task 02.08)

1. Run `php artisan db:seed` after setting `AUTH_DEMO_PASSWORD` locally in `app-web/.env` (creates `demo-admin` and `demo-user`).
2. Username/password flow: open `/register` (username 3–40 ASCII letters/digits/`-`/`_`, not an email), test invalid password (`401` Vietnamese error), login `demo-admin` and `demo-user`, logout revokes Bearer token (`401` on reused token).
3. RBAC flow: call `GET /api/v1/admin/session` unauthenticated (`401`), as `demo-user` (`403`), and as `demo-admin` (`200`).
4. OAuth flow: click Google/Facebook buttons on `/login`; verify success redirects to `/oauth/callback?token=...` and cancellation returns `/oauth/callback?error=oauth_cancelled`.

## Local proxy and CORS

In local dev/preview, React calls `/api/v1/...` through the Vite proxy in `frontend/vite.config.js` (forwarding to `http://127.0.0.1:8000`). `app-web/config/cors.php` currently restricts browser CORS to `api/health` (`GET`, `HEAD`) per the foundation health check tests; if a future deployment serves React and Laravel on different origins without a reverse proxy, coordinate a CORS update with task 01.

## Integration notes for task 03/04/05

- Send the Bearer token on protected API calls.
- Protect server-side Admin routes with `auth:sanctum` and `role:admin`; a frontend route guard alone is not authorization.
- Treat `/api/v1/admin/session` as a small permission check/integration probe; product CRUD routes should use the same middleware group.
- On 401 clear the session token and return to login; on 403 show an access-denied state.
