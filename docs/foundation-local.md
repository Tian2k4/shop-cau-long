# Gói 01 · Chạy React, Laravel và PostgreSQL

## Chuẩn bị

Cần PHP 8.4.1+, Composer, Node.js 24+ và pnpm 11.25.0. Cài dependency PHP bằng `bootstrap.ps1` từ thư mục gốc; không dùng `composer setup` để kiểm thử. Cần PostgreSQL local và PHP chạy với `pdo_pgsql` (kiểm tra bằng `php --ri pdo_pgsql`). Với XAMPP Windows nếu DLL đã có, thêm `-d extension=pdo_pgsql` ở lệnh chạy PHP, không cần sửa php.ini cả máy.

## 1. PostgreSQL local

Dùng PostgreSQL đã cài, hoặc tùy chọn Docker Desktop. Nếu chưa có `.env`, `bootstrap.ps1` sẽ tạo từ `app-web/.env.example`. Nếu đã có, giữ nguyên `APP_KEY` và chỉ cập nhật các dòng DB khi muốn chuyển môi trường local sang PostgreSQL. Đặt mật khẩu riêng, không đưa vào Git:

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5433
DB_DATABASE=shop_cau_long
DB_USERNAME=shop
DB_PASSWORD=
```

Nếu dùng PostgreSQL đã cài, điều chỉnh DB_PORT cho đúng. Nếu dùng Docker, chạy từ thư mục gốc:

```powershell
docker compose --env-file app-web/.env up -d --wait
```

Docker chỉ mở cổng trên loopback. Không chạy `down -v` nếu cần giữ dữ liệu. Endpoint kiểm kết nối không cần chạy migration hay seed.

### pgAdmin (tùy chọn)

Đặt `PGADMIN_DEFAULT_PASSWORD` riêng trong `app-web/.env`. `PGADMIN_DEFAULT_EMAIL` chỉ là tên đăng nhập local; không gửi email thật. Nếu mật khẩu có ký tự `$` hay `#`, dùng nháy đơn trong file `.env` để giữ nguyên giá trị.

```powershell
docker compose --env-file app-web/.env -f compose.yaml -f compose.pgadmin.yaml up -d --wait
```

Lần chạy đầu có thể cần chờ pgAdmin khởi tạo. Khi Compose báo healthy, mở http://127.0.0.1:5050 và đăng nhập bằng thông tin pgAdmin của bạn. Khi thêm server trong pgAdmin, dùng host `postgres`, cổng **5432** và tên DB/user/password từ `.env`. Laravel chạy trên Windows dùng `127.0.0.1:5433` mặc định; hai cổng khác nhau vì pgAdmin kết nối trực tiếp qua mạng Docker. Có thể đổi cổng pgAdmin bằng `PGADMIN_PORT`.

Dừng dịch vụ mà không xóa dữ liệu:

```powershell
docker compose --env-file app-web/.env -f compose.yaml -f compose.pgadmin.yaml stop
```

Cấu hình mật khẩu khởi tạo chỉ áp dụng khi volume được tạo lần đầu. Không xóa volume để đổi mật khẩu trong một DB đang dùng.

## 2. Laravel

```powershell
cd app-web
php artisan serve --host=127.0.0.1 --port=8000
# Hoặc nếu PHP XAMPP không có trên PATH / chưa bật pdo_pgsql:
# & 'D:\xampp\php\php.exe' -d extension=pdo_pgsql -S 127.0.0.1:8000 -t public
```

## 3. React

Mở terminal khác ở thư mục gốc:

```powershell
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Mở http://127.0.0.1:5173 để xem giao diện cửa hàng minh họa. Mở http://127.0.0.1:5173/status để kiểm tra kết nối: UI gọi `GET /api/health` qua Vite proxy, API trả 200 khi DB kết nối được, 503 khi không kết nối được. Kiểm riêng API ở http://127.0.0.1:8000/api/health. `pnpm build` kiểm tra build; `pnpm preview` kiểm thử bản build local chứ không dùng làm server production.

### Kiểm thử bổ sung trên máy thành viên cho task 01.03

Khi muốn kiểm thêm trên máy thành viên, mở nhánh `PhamNgocTan` và làm theo ba bước **PostgreSQL → Laravel → React** ở trên, dùng mật khẩu local riêng. Khi mở http://127.0.0.1:5173/status, trang cần hiện **Laravel đã kết nối cơ sở dữ liệu.** Bấm **Kiểm tra lại** và xác nhận thông báo hiện lại. Nếu lỗi, ghi bước và thông báo lỗi, không gửi file `.env`. Theo quyết định ngày 29/12/2026, kiểm tra này không còn là điều kiện hoàn thành task 01.03.

React mặc định gọi `/api/health` qua Vite proxy nên không cần bật chia sẻ khác nguồn cho luồng này. Để kiểm trực tiếp từ cổng frontend, Laravel chỉ cho các origin loopback mặc định của Vite dùng `GET/HEAD` tại `/api/health` trong môi trường local/test, không cấp quyền gửi cookie. Các API nghiệp vụ không nằm trong cấu hình này.

## Ranh giới với các gói khác

Mốc này chỉ kiểm đường kết nối React → Laravel → PostgreSQL và giữ trang chào Blade. Chưa có API sản phẩm. Nhóm đã chọn Gemini Flash cho chatbot; khi gói 03 có API danh mục/sản phẩm, chatbot sẽ dùng dữ liệu từ API đó để tư vấn. Phiên bản model cụ thể sẽ được xác định khi tích hợp; không dùng dữ liệu nháp làm giá hoặc tồn kho thật.
