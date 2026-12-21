# Shop bán đồ cầu lông · Nhóm 6767

Bộ khung đồ án cuối kỳ: Laravel trong `app-web/`, ReactJS trong `frontend/`.

Nhóm có 6 thành viên, nhóm trưởng là Phạm Ngọc Tân. Theo thông báo giảng viên được người dùng cung cấp, đề tài đúng là **Shop bán đồ cầu lông**, mốc thời gian **08/01/2027**; nộp **source code và báo cáo PDF**.

Repo GitHub chính thức: **https://github.com/Tian2k4/shop-cau-long**. Khi clone mới, thư mục mặc định là `shop-cau-long`. Bản làm việc local hiện có có thể giữ tên thư mục cũ mà không ảnh hưởng mã nguồn.

## Yêu cầu đồ án

- Stack đã chốt: ReactJS, PHP + Laravel và PostgreSQL. Blade và SQLite vẫn dùng cho trang chào/kiểm thử cũ.
- Có vai trò Admin và User, CRUD theo quyền. Admin quản lý đồ cầu lông, thông tin và giá sản phẩm; phạm vi CRUD của User cần được nhóm xác định.
- Khách hàng xem và mua sản phẩm; đăng nhập bằng username/password, Google và Facebook, có đăng xuất.
- Gửi email qua Mailtrap, thanh toán qua Stripe và chatbot dùng Gemini Flash để tư vấn theo dữ liệu sản phẩm cầu lông, khoảng giá, khuyến mãi. Phiên bản model cụ thể sẽ chọn khi tích hợp.
- Báo cáo gồm thông tin nhóm, thiết kế cơ sở dữ liệu, quan hệ giữa các bảng và mô tả chức năng. Theo thông báo: **cấm lấy source code trên mạng**. Được dùng AI hỗ trợ theo hướng dẫn trước đó; mỗi thành viên cần hiểu phần mình làm để demo.

Mốc đầu gói 01: [chạy React, Laravel và PostgreSQL local](docs/foundation-local.md). React hiện có [bản xem trước giao diện cửa hàng theo task 04.01](docs/04-01-storefront-wireframes.md) với dữ liệu minh họa; trang kiểm tra kết nối ở `/status`. Trang chào Blade vẫn giữ nguyên. Chưa triển khai các chức năng nghiệp vụ ở trên.

| Thư mục | Nội dung |
| --- | --- |
| `app-web/app/` | Controller, model và logic ứng dụng |
| `app-web/routes/` | Định nghĩa đường dẫn web |
| `app-web/resources/views/` | Giao diện Blade, hiện có trang chào |
| `app-web/database/` | Migration và dữ liệu mẫu |
| `app-web/public/` | Điểm vào của ứng dụng web |

## Chạy trên máy

Cần PHP **8.4.1 trở lên** để cài đúng các phiên bản trong `app-web/composer.lock` hiện tại; đã kiểm tra trên PHP 8.5.12. `composer.json` cho phép PHP từ 8.3, nhưng một số dependency đã khóa yêu cầu phiên bản cao hơn. Cài Composer và đưa vào PATH trên máy mỗi thành viên; `.tools/` không được chia sẻ qua Git. Script dùng Composer trong `.tools/` nếu có, hoặc Composer trong PATH. Mở terminal PowerShell ở thư mục gốc và chạy:

```powershell
.\bootstrap.ps1
cd app-web
php artisan serve
```

Nếu PowerShell chặn chạy script, dùng lệnh sau cho riêng lần cài đặt này, rồi chạy Laravel như trên:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\bootstrap.ps1
```

Khi dùng Composer đi kèm, script thử nạp extension ZIP cho tiến trình Composer nếu PHP chưa bật ZIP; không sửa `php.ini` của XAMPP.

Nếu dùng Composer cài hệ thống, PHP cần bật extension ZIP hoặc máy có `unzip`/`7z` để giải nén dependency. `bootstrap.ps1` tạo `.env` từ mẫu PostgreSQL khi chưa có và giữ nguyên APP_KEY đã có. Chỉ môi trường cũ đặt `DB_CONNECTION=sqlite` mới được tạo file SQLite local. Dùng `composer install` theo lock file, không dùng `composer update` chỉ để khởi động dự án.

Nếu VS Code chưa tìm thấy PHP và máy dùng XAMPP tại `D:\xampp`, thay dòng cuối bằng:

```powershell
& 'D:\xampp\php\php.exe' artisan serve
```

Mở http://127.0.0.1:8000. Trang chào dùng Blade và hiển thị ngay sau khi cài dependency PHP, không cần build CSS hoặc JS.

## Làm việc nhóm

Mỗi thành viên nhận lời mời Collaborator, chuyển sang nhánh mang tên mình và mở Pull Request về `main` khi hoàn thành. [Danh sách nhánh GitHub](https://github.com/Tian2k4/shop-cau-long/branches/all)

Nếu đã clone repo dưới tên cũ, lưu hoặc commit công việc đang làm trước khi cập nhật. Đổi remote sang URL mới, rồi trên nhánh cá nhân lấy bộ khung từ `main`:

```powershell
git remote set-url origin https://github.com/Tian2k4/shop-cau-long.git
git fetch origin
git merge origin/main
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\bootstrap.ps1
```

Nếu chưa có repo trên máy:

```powershell
git clone https://github.com/Tian2k4/shop-cau-long.git
cd shop-cau-long
git switch <ten-nhanh-ca-nhan>
git merge origin/main
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\bootstrap.ps1
```

Thay `<ten-nhanh-ca-nhan>` bằng đúng nhánh thành viên trong [quy trình Git](docs/git-workflow.md). `.env`, `vendor/`, `node_modules/`, `.tools/` và SQLite local không nằm trong repo; mỗi máy tự chuẩn bị môi trường.

### Mốc 01.01 · Phiên bản và lệnh chạy

- `app-web/`: Laravel 13 theo `composer.lock`, PHP 8.4.1+ (đã thử PHP 8.5.12).
- `frontend/`: React 19.3.1, Vite 8.4.4 theo `pnpm-lock.yaml`; Node.js 24+, pnpm 11.25.0.
- `compose.yaml`: PostgreSQL 16 local, cổng 5433. `compose.pgadmin.yaml`: pgAdmin tùy chọn, cổng 5050.

Từ thư mục gốc, chạy `./bootstrap.ps1` để chuẩn bị PHP. Sau khi điền cấu hình DB local theo hướng dẫn, chạy `docker compose --env-file app-web/.env up -d --wait` nếu dùng Docker. Trong hai terminal riêng, chạy `php artisan serve` ở `app-web/` và `pnpm install --frozen-lockfile` rồi `pnpm dev` ở `frontend/`. Mở http://127.0.0.1:5173 để xem giao diện cửa hàng minh họa; mở http://127.0.0.1:5173/status để kiểm tra kết nối Laravel và PostgreSQL.

## Agent workflow

Workflow hỗ trợ lập trình được điều chỉnh từ Godine: đọc yêu cầu và quyết định cũ → proposal/nguồn duyệt → plan/status → triển khai → kiểm chứng và review → lưu bài học. Codex đọc [AGENTS.md](AGENTS.md); Claude Code có [CLAUDE.md](CLAUDE.md) và bốn skill trong `.claude/skills/`. Agent khác đọc hướng dẫn chung và skill tương ứng trực tiếp.

Xem [quy trình và ví dụ sử dụng](docs/workflow.md), [bộ nhớ quyết định](.agents/notes/README.md) và [quy trình Git của nhóm](docs/git-workflow.md). Đây là workflow cho trợ lý trong editor/CLI; không khởi chạy dịch vụ agent, không cài chatbot vào website và không tự commit/push.

Ví dụ giao việc: “Phân tích và viết proposal cho chức năng quản lý sản phẩm, chưa code”; “Triển khai proposal `<id>` đã duyệt”; “Tiếp tục `<id>` từ status”; hoặc “Review thay đổi hiện tại, chưa commit/push”.

Kiểm bộ khung và note từ thư mục gốc, không cài thêm dependency:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\notes-index.ps1
```

Khi Laravel đang chạy, thêm `-CheckHttp` vào lệnh `check.ps1` để kiểm trang chào HTTP 200 và đúng tên nhóm. Dùng `-Filter <test>` khi chỉ cần chạy test liên quan. Việc chỉ sửa tài liệu không bắt buộc chạy toàn bộ kiểm tra Laravel.
