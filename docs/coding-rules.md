# Quy tắc code theo giai đoạn

## Áp dụng ngay

- Dùng cấu trúc Laravel trong `app-web/`: route ánh xạ request, controller xử lý luồng, model quan hệ dữ liệu; không dồn nghiệp vụ tương lai vào một route closure.
- Sửa nhỏ, dùng lại cấu hình hiện có. Đọc mã trước khi đổi; không sửa `vendor/`, file cache sinh ra hoặc kéo cả dự án khác vào làm nền.
- Giữ APP_KEY. `.env`, `.tools/`, `vendor/`, `node_modules/`, SQLite local và dữ liệu bí mật không đưa lên GitHub.
- Không dùng `composer setup` để kiểm tra: script đó tạo key, chạy migration và cài/build frontend. Dùng `bootstrap.ps1` để cài bộ khung, `scripts/check.ps1` để kiểm.
- Không tắt TLS, kiểm chứng chỉ, audit/security blocking hoặc giả lập PASS để vượt lỗi cài đặt.
- Migration đã dùng chung cần thay đổi bằng migration mới; không chạy lệnh xóa dữ liệu để sửa môi trường của người khác.
- Giải thích ngắn phần code đã làm và cách demo để thành viên hiểu và trả lời được khi báo cáo.

## Khi triển khai nghiệp vụ sau này

Đây là tiêu chí thiết kế/review khi người dùng giao việc tương ứng, không phải yêu cầu triển khai ngay:

- Admin/User kiểm quyền phía server; không chỉ ẩn nút giao diện. Xác định CRUD của User trước khi code phần đó.
- Laravel validation và cơ chế hash password sẵn có; không lưu password thô. Yêu cầu đăng nhập là username/password, không tự thay bằng email-only.
- Email dùng Mailtrap; test không gửi thư thật. OAuth dùng Google và Facebook khi đã có môi trường test và callback phù hợp.
- Stripe: xử lý trạng thái thanh toán phía server, xác thực webhook và chống xử lý lặp; không đánh dấu đã trả tiền chỉ dựa vào redirect trình duyệt.
- Chatbot lấy dữ liệu giá, giảm giá và tồn kho từ cửa hàng; không bịa sản phẩm/giá. Chờ chọn nhà cung cấp/model trước khi tích hợp dịch vụ có phí.
- Tiền lưu với độ chính xác phù hợp, tránh float cho tính tổng. Các quyết định schema và MySQL/PostgreSQL cần nhóm chốt.
