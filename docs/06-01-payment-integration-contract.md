# Hợp đồng tích hợp thanh toán và email

Phạm vi tài liệu này là task 06.01. Nội dung khóa các điểm nối để task 06.02–06.08 có thể triển khai theo cùng một quy ước. Tài liệu không có khóa Stripe, webhook secret, SMTP password hoặc dữ liệu người mua.

## Đơn hàng mẫu

Các trường hiện có trong Laravel là nguồn dữ liệu của đơn hàng:

| Trường | Quy ước |
|---|---|
| `orders.id` | Khóa nội bộ, dùng trong quan hệ DB và tham chiếu server-side. |
| `orders.order_code` | Mã hiển thị dạng `ORD-YYYYMMDD-XXXXXX`; duy nhất. Stripe metadata mang cả `order_id` và `order_code`. |
| `orders.status` | Trạng thái nghiệp vụ của đơn, theo bảng bên dưới. |
| `orders.total_amount` | Tổng VND nguyên đơn vị, server tính từ giá sản phẩm hiện tại khi tạo order. Không lấy tổng từ frontend. |
| `order_items.unit_price`, `quantity` | Snapshot đơn giá và số lượng lúc tạo đơn, dùng làm dữ liệu đối chiếu. |
| `orders.shipping_name`, `shipping_phone`, `shipping_address`, `note` | Thông tin giao hàng hiện có. Không gửi toàn bộ địa chỉ giao hàng vào Stripe metadata. |

Ví dụ tổng đơn là **1.250.000 VND**. Stripe Checkout nhận `currency=vnd`, `unit_amount=1250000` và quantity theo từng item. Với item giá 250.000 VND, số lượng 5, tổng line item là 1.250.000. Server phải kiểm tra tổng line items khớp `orders.total_amount` trước khi tạo phiên.

Mẫu dữ liệu đơn (giá trị minh họa, không phải dữ liệu khách hàng thật):

```json
{
  "id": 42,
  "order_code": "ORD-20261230-A1B2C3",
  "status": "pending",
  "total_amount": 1250000,
  "items": [
    {
      "product_name": "Vợt cầu lông mẫu",
      "unit_price": 250000,
      "quantity": 5
    }
  ]
}
```

Với mẫu này, backend dựng một Stripe line item có `unit_amount=250000`, `quantity=5`, `currency=vnd`; metadata chứa `order_id=42` và `order_code=ORD-20261230-A1B2C3`. Không gửi thông tin giao hàng trong metadata.

Stripe liệt kê VND là tiền tệ zero-decimal, vì vậy giá trị API dùng chính số VND nguyên, không nhân hoặc chia 100. Tài khoản Stripe và phương thức thanh toán đang dùng vẫn cần xác minh khả năng presentment VND trong test mode khi tích hợp.

## Trạng thái

### Trạng thái đơn hàng

Giữ các giá trị đang có trong `Order`:

| Trạng thái | Ý nghĩa |
|---|---|
| `pending` | Đơn đã tạo, chưa có xác nhận thanh toán thành công. |
| `paid` | Server đã xác minh sự kiện Stripe hợp lệ và khớp đơn, tiền tệ, số tiền. |
| `cancelled` | Phiên thanh toán hết hạn theo quy tắc webhook của task 06.04. |
| `failed` | Thanh toán thất bại sau khi server nhận kết quả có thẩm quyền. |

Redirect từ Stripe không tự đổi `orders.status`. Trang kết quả gọi API Laravel đọc lại trạng thái. Nếu webhook chưa xử lý xong, API tiếp tục trả trạng thái chờ.

### Trạng thái payment attempt

Task 06.02 tạo bản ghi payment riêng để lưu mỗi lần thử và Stripe identifiers. Bộ giá trị đề xuất là `pending`, `succeeded`, `failed`, `cancelled`, `expired`. `orders.status` là trạng thái nghiệp vụ gộp, còn payment attempt giữ lịch sử giao dịch. Không lưu số thẻ hoặc CVC.

Webhook phải xác minh chữ ký, tra theo Stripe event/session identifier, khớp order, `amount_total` và currency. Lưu event đã xử lý hoặc dùng khóa duy nhất tương đương để webhook lặp không cập nhật trùng và không gửi email nhiều lần. Quy tắc chuyển trạng thái khi nhiều attempt cạnh tranh thuộc task 06.04, không suy từ thứ tự request trình duyệt.

## Luồng tích hợp dự kiến

1. Backend đọc đơn và item snapshot từ DB, xác minh đơn còn `pending`, dựng line items và metadata tối thiểu.
2. Backend tạo Stripe Checkout Session ở test mode. Một attempt ghi session ID, trạng thái ban đầu và currency/amount đã gửi.
3. Frontend chuyển người mua tới URL Checkout do Stripe trả về. Success/cancel URL chỉ điều hướng về giao diện kết quả.
4. Stripe gửi webhook tới Laravel. Laravel xác minh chữ ký và dữ liệu, cập nhật attempt/order có tính idempotent.
5. Khi order chuyển sang `paid` lần đầu, task 06.06 phát email xác nhận qua Mailtrap sandbox.
6. Task 06.05 hiển thị kết quả bằng trạng thái đọc từ Laravel, không chỉ dựa vào success URL.

### API Task 06.03

- `POST /api/v1/orders/{order}/checkout-session` yêu cầu `auth:sanctum` và chỉ người sở hữu order được gọi.
- Backend chỉ tạo Session khi order còn `pending`, có item snapshot hợp lệ và tổng item khớp `orders.total_amount`.
- Request không nhận amount hoặc currency từ client. Backend lưu một payment attempt `pending`, gửi `unit_price` VND nguyên đơn vị và quantity cho Stripe Checkout, rồi lưu `stripe_session_id`.
- Response thành công gồm `payment_id`, `checkout_url` và `order_code`. Client điều hướng tới `checkout_url`.
- `success_url` và `cancel_url` hướng về `{FRONTEND_URL}/payment/result`. Task 06.05 xây trang này và đọc trạng thái hiện tại từ Laravel.
- Callback mang `order_id`; success callback còn mang `session_id` do Stripe thay thế. Cancel callback chỉ mang `order_id` và mã đơn để trang kết quả truy vấn trạng thái hiện tại.
- API từ chối cấu hình không phải Stripe test key. Lỗi tạo phiên trả thông báo chung và không đánh dấu order đã thanh toán.

### Webhook task 06.04, kết quả task 06.05 và email task 06.06

- `POST /api/v1/payments/stripe/webhook` là endpoint Stripe gọi, không dùng Sanctum. Laravel xác minh `Stripe-Signature` bằng raw body và `STRIPE_WEBHOOK_SECRET`; chữ ký sai bị từ chối.
- Event ID lưu ở `stripe_webhook_events.event_id` có unique constraint. Session phải khớp payment, order metadata, amount VND và currency trước khi thay đổi trạng thái.
- `checkout.session.completed` chỉ đánh dấu đã trả tiền khi `payment_status=paid`. Async success/failure và session expired cập nhật payment attempt tương ứng.
- Mỗi đơn chỉ có tối đa một payment attempt pending để tránh mở nhiều Checkout Session có thể thu cùng đơn.
- `GET /api/v1/orders/{order}/payment-status` yêu cầu `auth:sanctum` và chủ đơn. Có thể truyền `session_id` để giới hạn kết quả vào Checkout Session cụ thể.
- Task 06.05 dùng trang `/payment/result` gọi API trạng thái backend. Query string `cancelled`/`session_id` không tự xác nhận hoặc phủ nhận thanh toán; khi event chưa tới, giao diện hiển thị pending.
- Task 06.06 gửi email Mailtrap một lần khi order chuyển sang `paid`; lỗi gửi được bắt và không làm webhook thất bại.
- Dấu gửi thành công lưu tại `orders.email_sent_at`. Migration đổi tên từ `confirmation_sent_at` giữ nguyên timestamp đã lưu. Email chờ gửi lại được theo dõi bằng `confirmation_pending_at`.

## Cấu hình môi trường

Các tên dưới đây là hợp đồng cấu hình dự kiến cho những task tích hợp. Giá trị thật chỉ đặt trong `.env` cục bộ hoặc secret store của môi trường được giao.

| Biến | Dùng cho |
|---|---|
| `STRIPE_KEY` | Publishable test key, chỉ phục vụ thành phần Stripe được phép chạy trên client nếu cần. |
| `STRIPE_SECRET` | Secret test key, chỉ đọc ở Laravel. |
| `STRIPE_WEBHOOK_SECRET` | Secret endpoint dùng xác minh chữ ký webhook, chỉ đọc ở Laravel. |
| `STRIPE_CURRENCY` | Đặt `vnd` cho đơn hàng theo hợp đồng hiện tại. |
| `MAIL_MAILER` | Đặt `smtp` khi kiểm thử kết nối Mailtrap Email Sandbox. |
| `MAIL_SCHEME`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Sao chép đúng thông số SMTP của sandbox Mailtrap do nhóm quản lý. Không đưa giá trị thật vào `.env.example`. |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Người gửi hiển thị của email test. |

Task 06.03 bổ sung cấu hình Stripe trong `config/services.php`. `config/mail.php` hỗ trợ SMTP qua các biến `MAIL_*`. Mailtrap Email Sandbox bắt email trong inbox test để kiểm tra, phù hợp cho task 06.06–06.08. Không dùng thông tin đăng nhập Mailtrap Email API thay cho SMTP sandbox.

## Dữ liệu test và bảo vệ secret

- Dùng test mode của Stripe và thẻ test chính thức được Stripe cung cấp tại thời điểm kiểm thử. Không nhập thẻ thật.
- Dùng Stripe CLI hoặc cấu hình webhook test được cấp cho nhóm để chuyển sự kiện test về Laravel. Không ghi webhook secret vào lệnh được lưu trong Git hoặc log dùng chung.
- Dùng Mailtrap Email Sandbox. Xác nhận thư nằm trong sandbox inbox trước khi nghiệm thu email.
- `.env` đã bị loại khỏi luồng chia sẻ repo. Không sửa APP_KEY hiện có. Không thêm credentials vào fixture, ảnh chụp, note, issue hoặc tài liệu.
- Task 06.01 không tạo tài khoản Stripe/Mailtrap và không chia sẻ credential. Chủ sở hữu môi trường cung cấp test credentials cho người triển khai qua kênh riêng.

## Điểm nối với các task kế tiếp

| Task | Điểm cần tuân theo |
|---|---|
| 06.02 | Bổ sung lưu payment attempt, Stripe IDs và transaction state; giữ tổng VND và item snapshot. |
| 06.03 | Tạo Checkout Session phía server từ dữ liệu đơn; trả URL Session cho frontend, không đánh dấu `paid` ở bước redirect. |
| 06.04 | Xác minh Stripe webhook và cập nhật payment/order idempotently. |
| 06.05 | Trang kết quả thành công/hủy đọc order/payment state hiện tại từ Laravel. |
| 06.06 | Gửi email xác nhận Mailtrap khi đơn chuyển `paid`, có chặn gửi trùng. |
| 06.07 | Nối giỏ hàng task 05 với đơn thật, checkout, lịch sử và email. |
| 06.08 | Kiểm thử thành công, hủy, lỗi, webhook lặp và trạng thái chờ khi redirect về trước webhook. |

## Nguồn tham khảo

- [Stripe supported currencies](https://docs.stripe.com/currencies) — quy tắc đơn vị tiền và danh sách zero-decimal currencies gồm VND.
- [Mailtrap Sandbox SMTP Integration](https://docs.mailtrap.io/email-sandbox/setup/sandbox-smtp-integration) — lấy cấu hình SMTP sandbox.
- [Mailtrap Email Sandbox overview](https://docs.mailtrap.io/email-sandbox/overview) — sandbox bắt email thử nghiệm để xem trong inbox.
