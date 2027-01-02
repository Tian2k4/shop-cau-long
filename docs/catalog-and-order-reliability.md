# Danh mục và vận hành đơn hàng

## Cập nhật cơ sở dữ liệu

Sau khi sao lưu cơ sở dữ liệu local, chạy migration từ `app-web/`.

```powershell
php artisan migrate
```

Migration bổ sung danh mục, giá khuyến mãi, thông số, trạng thái sản phẩm và thông tin giữ hàng, gửi email. Tên danh mục cũ được chuyển sang bảng danh mục. Đơn cũ không tự được đánh dấu đã giữ hàng.

## Quản lý sản phẩm

Trang `/admin` sử dụng bearer token của tài khoản Admin. Tạo danh mục trước khi thêm sản phẩm. Thao tác xóa sản phẩm sẽ ẩn sản phẩm để giữ liên kết với đơn hàng. Danh mục đang được sử dụng không thể xóa.

Giỏ hàng và đơn hàng dùng giá khuyến mãi hợp lệ hiện tại của server. Giá được lưu vào chi tiết đơn khi tạo đơn. Tồn kho được giữ trong cùng transaction tạo đơn và hoàn lại khi webhook xác nhận phiên hết hạn hoặc thất bại.

## Tác vụ định kỳ

Chạy scheduler trong môi trường ứng dụng để gửi lại email lỗi và giải phóng đơn bỏ dở sau 24 giờ khi không còn payment pending.

```powershell
php artisan schedule:work
```

Có thể chạy riêng `php artisan orders:retry-confirmations` và `php artisan orders:expire-unpaid`. Email được gửi sau khi thanh toán xác nhận, có lưu thời điểm gửi ở `orders.email_sent_at` để hạn chế gửi trùng. Nếu tiến trình dừng sau khi SMTP nhận thư nhưng trước khi lưu trạng thái, thư có thể được gửi lại.

Khi khách quay về từ nút hủy Stripe, có thể mở lại phiên đang chờ từ chi tiết đơn. Webhook hợp lệ quyết định trạng thái thanh toán và thời điểm hoàn hàng. Cần cấu hình webhook Stripe test và Mailtrap sandbox để kiểm thử tích hợp.
