# Proposal: Đăng nhập và phân quyền theo task 02

## Metadata
ID: 2026-12-26-auth-role-nguyenthihang
Author: agent
Owner: Nguyễn Thị Hằng
Created: 2026-12-26
Status: approved
Area: app-web authentication, frontend auth screens
Architecture Impact: users schema, Sanctum bearer tokens, Socialite OAuth, API /api/v1/auth, React auth flow
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 02 của workbook cần hoàn thiện xác thực username/password, vai trò Admin/User, bảo vệ endpoint quản trị, giao diện đăng nhập, Google/Facebook OAuth và kiểm thử tích hợp. Bộ khung hiện chỉ có User mặc định và health API.

## 2. Hiện trạng
- Workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, sheet `02 Đăng nhập`, giao task 02.01–02.08 cho Nguyễn Thị Hằng.
- Task sheet 02 yêu cầu username/password, Sanctum Bearer Token, role Admin/User, đăng xuất thu hồi token và OAuth Google/Facebook.
- Sheet `CSDL & API Contract` định nghĩa base `/api/v1`, endpoints `/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout`, `/auth/oauth/{provider}/redirect` và callback; schema dùng `provider`/`provider_id`.
- Người dùng xác nhận dùng `/api/v1/auth/...` và bắt đầu triển khai task 02 trong chat ngày 26/12/2026.
- Chưa có Sanctum/Socialite, migration chưa có username/role/provider identifiers, React chưa có màn auth.

## 3. Mục tiêu và phạm vi
- Thực hiện task 02.01–02.08: hợp đồng phiên/quyền, users và dữ liệu mẫu an toàn, username/password register/login/me/logout, middleware role, form React, Google/Facebook OAuth, kiểm thử và hướng dẫn tích hợp.
- API dùng `/api/v1/auth/...`; đăng nhập bằng username/password. Email là thông tin tài khoản và OAuth, không thay username làm credential đăng nhập.
- Role values là `admin` và `user`; endpoint quản trị được bảo vệ server-side bằng Sanctum và role middleware.

## 4. Giải pháp
- Dùng Laravel Sanctum personal access tokens dạng Bearer; logout xóa token hiện tại.
- Bổ sung username unique, role, provider/provider_id theo hợp đồng CSDL/API chung; mật khẩu nullable cho OAuth-only accounts.
- Dùng Socialite cho Google/Facebook; callback chỉ chấp nhận provider đã cấu hình và email hợp lệ; token trả về frontend qua callback route theo hợp đồng hiện tại.
- Dùng React form và fetch wrapper gắn Bearer token, sessionStorage, xử lý 401/403 và trạng thái lỗi/loading; nút OAuth dùng redirect backend.
- Cấu hình demo accounts qua môi trường local, không commit credential; OAuth tests mock provider, không gọi dịch vụ thật.

## 5. Phương án khác
- `/api/login` theo task sheet 02: không chọn vì sheet API chung chốt `/api/v1` và được người dùng xác nhận.
- Email/password: không chọn vì task sheet 02 và yêu cầu đồ án đều chốt username/password.
- Session cookie: không chọn vì workbook ghi Sanctum Bearer Token.

## 6. Tác động
- Thêm Sanctum và Socialite vào composer manifest/lock.
- Thêm migration users, middleware, controllers, routes, seeder/factory và tests.
- Thêm auth client/screens vào React. Không gọi OAuth thật nếu chưa có credentials; không tạo tài khoản dịch vụ.

## 7. Rủi ro
- OAuth trực tiếp cần client IDs/secrets và callback URLs; chỉ kiểm thử bằng mock khi chưa được cấu hình.
- Dữ liệu users hiện có cần migration bổ sung tương thích; không xóa hoặc reset database.
- Bearer token trong sessionStorage có thể bị đọc nếu XSS; giới hạn token trong session trình duyệt và không lưu vào log.

## 8. Kiểm chứng
- PHPUnit kiểm tra đăng ký/đăng nhập username, sai mật khẩu, me/logout token, 401/403 role và OAuth callback mock.
- Pint --test cho PHP sửa đổi; pnpm build cho frontend; scripts/check.ps1 và notes-index -Check.
- Chạy migration không phá dữ liệu và kiểm tra PostgreSQL khi môi trường local khả dụng.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-26
Approval Source: “hãy bắt đầu làm nhiệm vụ của mình đi”; user xác nhận: “Chọn bộ API `/api/v1/auth/...` theo sheet CSDL & API Contract.”
Comments: Người dùng cũng cho phép fast-forward/merge origin/main vào NguyenThiHang sau kiểm tra thay đổi. Login dùng username/password theo task 02.
Scope of Rejection: -

## 10. Next Action
Triển khai task 02.01–02.08 theo plan; ghi trạng thái và giới hạn cấu hình OAuth thật.
