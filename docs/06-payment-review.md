# Rà soát gói 06 · Thanh toán và email

Nguồn đối chiếu là hợp đồng 06.01 và các proposal/status trong repo. Chưa đọc được phiên bản hiện tại của workbook nhóm, vì vậy cần đối chiếu lại tiêu chí trong Excel trước khi nghiệm thu cuối.

| Task | Mã hiện có và kết quả kiểm tra | Phần còn cần xác nhận |
|---|---|---|
| 06.01 | Hợp đồng trong `docs/06-01-payment-integration-contract.md`. | Đối chiếu workbook hiện tại. |
| 06.02 | Có payment attempts, Stripe IDs, webhook events, `paid_at` và `orders.email_sent_at`. Migration đổi tên giữ dữ liệu dấu gửi cũ. | Theo chỉ thị người dùng, dùng dấu gửi ở cấp đơn. Cần đồng bộ lại sheet CSDL & API Contract của nhóm. |
| 06.03 | Checkout kiểm chủ đơn, tổng tiền và test key, lưu attempt và dùng idempotency key. Test HTTP giả lập có kiểm tra dùng lại phiên. | Cần tài khoản Stripe test hỗ trợ VND và thử phiên thật. |
| 06.04 | Webhook xác minh chữ ký, session, tiền, tiền tệ và metadata. Test có chữ ký sai, timestamp cũ, sự kiện lặp và số tiền lệch. | Cần webhook test chuyển về máy local. |
| 06.05 | Trang kết quả đọc API của chủ đơn, polling có giới hạn và phân biệt quay về từ nút hủy. | Cần thử trên trình duyệt với Stripe test. |
| 06.06 | Email có dấu gửi và lịch thử lại. Test dùng Mail fake, kiểm tra không gửi trùng khi webhook lặp. | Cần SMTP Mailtrap sandbox và scheduler hoạt động. |
| 06.07 | Giỏ, tạo đơn, lịch sử, chi tiết và nút mở Checkout nối API Laravel. | Cần thử toàn luồng với PostgreSQL và Stripe test. |
| 06.08 | Có test tự động cho thành công, chờ, lỗi, hết hạn, chữ ký, phân quyền và gửi lại email. | Chưa kiểm tra nhận thư trong Mailtrap và luồng Stripe test thực tế. |

## Chạy kiểm tra

Từ thư mục gốc, chạy `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1`. Build React bằng `pnpm build` trong `frontend/`.

## Kiểm tra tích hợp của nhóm

1. Sao lưu DB local và chạy migration. Khởi động Laravel, React và `php artisan schedule:work`.
2. Đặt Stripe test key, webhook signing secret và SMTP Mailtrap sandbox trong `app-web/.env` theo cấu hình riêng của nhóm. Không chia sẻ giá trị secret.
3. Chuyển tiếp webhook test tới `/api/v1/payments/stripe/webhook`. Kiểm tra đăng nhập, thêm hàng, tạo đơn, thanh toán test và trạng thái lịch sử.
4. Kiểm tra quay về từ nút hủy, gửi lại webhook trùng và xác nhận chỉ có một thư trong Mailtrap. Ghi kết quả thực tế trước khi đánh dấu 06.08 hoàn thành.
