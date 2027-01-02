# Proposal: Task 06.01 · Hợp đồng thanh toán và email

## Metadata
ID: 2026-12-30-task-06-01-payment-contract-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: docs, app-web payment integration boundary
Architecture Impact: documents payment and email integration contract for Tasks 06.01–06.08
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 06.01 yêu cầu chốt mã đơn, số tiền, trạng thái thanh toán, cấu hình môi trường và tài khoản test để các task tiếp theo tích hợp Stripe và Mailtrap nhất quán. Repo hiện có Order với `order_code`, `total_amount` nguyên VND và trạng thái `pending`, `paid`, `cancelled`, `failed`, nhưng chưa có hợp đồng tích hợp cho Stripe/email.

## 2. Hiện trạng
- Task 06.01 trong sheet `06 Thanh toán và Email` yêu cầu chốt mẫu đơn và biến môi trường, phối hợp với 05.01, có đơn mẫu/cấu hình cần dùng và không đưa khóa lên Git.
- `app-web/app/Models/Order.php` định nghĩa bốn trạng thái nêu trên và cast `total_amount` sang integer.
- `app-web/database/migrations/2026_12_26_000002_create_carts_and_orders_tables.php` lưu `orders.total_amount` và snapshot `order_items.unit_price` bằng unsigned big integer.
- `OrderController::store()` tính tổng từ giá sản phẩm ở server và tạo đơn `pending`.
- Chưa có Stripe SDK, cấu hình Stripe trong `config/services.php`, payment model/table hoặc Mailtrap integration.

## 3. Mục tiêu và phạm vi
- Ghi hợp đồng thanh toán/email có thể dùng cho 06.02–06.08.
- Giữ nguyên các trường đơn hàng hiện hữu; phân biệt trạng thái đơn với trạng thái payment attempt.
- Chốt quy tắc mã tiền, metadata, luồng xác nhận, môi trường test và tên biến cấu hình.
- Không tích hợp SDK, tạo migration, gọi dịch vụ ngoài hoặc gửi email trong task này.

## 4. Giải pháp
- Dùng `order_code` làm mã đơn hiển thị, `orders.id` làm khóa nội bộ và gắn `order_id` cùng `order_code` vào metadata Stripe.
- Giữ giá trị VND nguyên đơn vị xuyên suốt. Tạo Checkout Session từ snapshot item/tổng do server tính, không nhận tổng tiền từ trình duyệt.
- Dùng trạng thái đơn hiện có. Bản ghi payment ở task 06.02 quản lý trạng thái lần thanh toán riêng, cùng Stripe Checkout Session/PaymentIntent ID và idempotency cho webhook.
- Chỉ xác nhận `paid` sau khi webhook hợp lệ và khớp đơn/số tiền/tiền tệ. Redirect chỉ hiển thị kết quả đang chờ hoặc trạng thái đã đọc lại từ server.
- Gửi email xác nhận sau khi webhook chuyển đơn sang `paid`; xử lý lặp webhook không gửi lặp email.
- Đặt Stripe test keys, webhook secret và Mailtrap sandbox SMTP credentials trong `.env` cục bộ. Không ghi giá trị thật vào repo hoặc note.
- Ghi cấu hình đề xuất `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CURRENCY=vnd` và dùng `MAIL_*` hiện có cho Mailtrap sandbox. Không quyết định phiên bản SDK hoặc tự tạo tài khoản.

## 5. Phương án khác
- Coi redirect thành công là thanh toán thành công: loại vì trình duyệt không phải nguồn xác nhận đáng tin.
- Thay các trạng thái Order hiện tại bằng một bộ trạng thái mới: không chọn vì làm thay đổi luồng 05.01 và gây lệch hợp đồng đã có.
- Lưu tiền theo đơn vị nhỏ nhân 100: không phù hợp với VND zero-decimal và kiểu dữ liệu hiện có.

## 6. Tác động
- Thêm tài liệu hợp đồng `docs/06-01-payment-integration-contract.md`.
- Không đổi schema, API runtime, dependency, cấu hình `.env` hoặc dữ liệu hiện có.
- Các task 06.02–06.08 cần tuân theo hợp đồng; thay đổi schema vẫn do task tương ứng thực hiện.

## 7. Rủi ro
- Webhook có thể đến trùng hoặc không theo thứ tự; task 06.04 cần xác minh chữ ký và bảo đảm xử lý idempotent.
- Test keys/credential không được chia sẻ trong Git hoặc note. Mailtrap phải dùng Email Sandbox cho kiểm thử.
- Cần xác minh khả năng Stripe presentment VND của cấu hình tài khoản test khi bắt đầu task 06.03.

## 8. Kiểm chứng
- Đối chiếu tên trường, trạng thái và cách tính tổng với model, migration, controller hiện có.
- Đọc tài liệu Stripe về đơn vị tiền VND và Mailtrap Email Sandbox để ghi đúng giới hạn test.
- Chạy `scripts/notes-index.ps1 -Check` sau khi thêm plan/status.

## 9. Human Review
Decision: Approved
Reviewer: Người dùng
Review Date: 2026-12-30
Approval Source: “bây giờ làm giúp tôi task 06.01”
Comments: Chỉ triển khai phần chốt hợp đồng và chuẩn bị cấu hình theo phạm vi task 06.01.
Scope of Rejection: -

## 10. Next Action
Tạo hợp đồng tích hợp và implementation plan/status cho task 06.01, sau đó kiểm tra tính nhất quán của note.
