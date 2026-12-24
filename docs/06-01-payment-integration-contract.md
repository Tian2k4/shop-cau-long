# Hợp đồng đơn mẫu cho task 06.01

Task: 06.01 · Thiết kế · Owner: Nguyễn Hữu Thanh Tùng
Nguồn: workbook `Dang_ky_cong_viec_Shop_cau_long_Nhom_6767.xlsm`, tab `06 Thanh toán và Email`, task 06.01; tab `CSDL & API Contract`.

## Phạm vi task

Thống nhất cấu trúc đơn mẫu, số tiền, trạng thái và biến môi trường test giữa gói 05 và 06. Đây là tài liệu hợp đồng tích hợp, chưa tạo migration, route hay gọi dịch vụ thanh toán/email.

## Đơn mẫu theo dữ liệu Task 05

Task 05 hiện là bản xem trước React, dữ liệu mock trong bộ nhớ trình duyệt. UI đang dùng `order.id`, `status`, `createdAt`, `items[].productId/name/unitPrice/quantity` và giá trị `total` tính từ giỏ. Đây chưa phải response API; không gửi trực tiếp `total` từ trình duyệt làm số tiền thanh toán.

```json
{
  "order_code": "DEMO-2026-001",
  "status": "pending_payment",
  "payment_method": "stripe",
  "payment_status": "unpaid",
  "total_amount": 1250000,
  "currency": "vnd",
  "items": [
    {
      "product_id": "mock-shoe-01",
      "product_name": "Giày cầu lông Demo Court",
      "unit_price": 1250000,
      "quantity": 1
    }
  ]
}
```

`order_code` là mã đơn ổn định để API thanh toán nhận diện. Trong UI mock, trường `id` hiển thị mã đơn và `createdAt` là thời điểm tạo; khi nối API, ánh xạ `id` → `order_code`, `createdAt` → `created_at`, `items[].productId` → `product_id`, `items[].name` → `product_name`, `items[].unitPrice` → `unit_price`. `total` phía React chỉ phục vụ demo; backend gói 05 phải tính `total_amount` từ giá server và số lượng. Tiền là số nguyên VND. Gói 06 tạo Stripe Checkout với currency `vnd`, không nhân số tiền lên 100. Tên/đơn giá trong `items` được snapshot khi backend tạo đơn.

## Trạng thái và bàn giao

- Khi tạo đơn: `status=pending_payment`, `payment_method=stripe`, `payment_status=unpaid`. Task 05 UI đã dùng `pending_payment`; trạng thái thanh toán `unpaid` cần backend/API bổ sung vì mock hiện chưa có trường này.
- Gói 06 chỉ chuyển `payment_status=paid` và cập nhật trạng thái đơn sau webhook Stripe hợp lệ, khớp đơn/số tiền và đã chống xử lý lặp.
- Hủy checkout hoặc chỉ quay về URL thành công không xác nhận đã thanh toán.
- Tên cột `payment_status`, `total_amount`, `order_code` và endpoint `POST /api/v1/orders/{order_code}/stripe-checkout` theo tab `CSDL & API Contract`. Bảng `payments` có `amount`, `status`, `email_sent_at`; bảng `stripe_webhook_events` unique `event_id`.
- Bản xem trước Task 05 hiện chưa tạo mã đơn backend hay response API. Hợp đồng trên là shape đích khi gói 05 nối API; giữ UI mock là dữ liệu demo cho đến lúc đó.

## Biến môi trường test

Đã thêm tên biến mẫu vào `app-web/.env.example`; giá trị bí mật phải đặt riêng trong `app-web/.env` local:

- Stripe test: `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`.
- Mailtrap sandbox SMTP: `MAILTRAP_HOST`, `MAILTRAP_PORT`, `MAILTRAP_USERNAME`, `MAILTRAP_PASSWORD`.
- URL giao diện local cho callback Checkout: `FRONTEND_URL` (mặc định `http://localhost:5173`).

Task 06.03 cung cấp endpoint demo local `POST /api/v1/orders/DEMO-2026-001/stripe-checkout`. Server chỉ lấy sản phẩm/số tiền từ fixture cấu hình, tính tổng bằng VND số nguyên rồi tạo Stripe Checkout Session; response trả `checkout_url`. Endpoint trả 404 ngoài môi trường local/testing. Chỉ chấp nhận secret key `sk_test_`.

Task 05 hiện chưa có API/database đơn thật. Khi backend 05 sẵn sàng, thay fixture bằng order repository/DB và dùng `orders.total_amount` cùng snapshot `order_items`; không nhận giá/tổng từ React. Chưa gửi request Stripe thật trong bước triển khai này.
