# Proposal: Hợp đồng tích hợp đơn mẫu cho task 06.01

## Metadata
ID: 2026-12-24-task-06-01-payment-contract-agent
Author: agent
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-24
Status: approved
Area: docs/06-01-payment-integration-contract.md, app-web/.env.example
Architecture Impact: Hợp đồng đơn và biến môi trường cho Stripe/Mailtrap sandbox
Overrides: none
Related Bugs: none

## 1. Vấn đề
Task 06.01 yêu cầu chốt mã đơn, số tiền, trạng thái và tài khoản test với gói 05. Workbook đã có một API contract ở tab riêng, nhưng task vẫn yêu cầu hai gói thống nhất response đơn. Người phụ trách gói 05 chưa xác nhận enum trạng thái đơn.

## 2. Hiện trạng
Tab `CSDL & API Contract` chốt `orders.order_code`, `status`, `payment_method`, `payment_status`, `total_amount`; `payments.amount/status/email_sent_at`; endpoint Stripe Checkout dưới `/api/v1`. Sau khi pull task 05, React có mock `id`, `status=pending_payment`, `createdAt`, item fields và `total` frontend. UI ghi rõ chưa nối API/database; Laravel chưa có model/order/payment nghiệp vụ hay cấu hình Stripe.

## 3. Mục tiêu và phạm vi
Soạn đơn mẫu và hợp đồng bàn giao cho 05/06, thêm tên biến rỗng cho môi trường sandbox vào `.env.example`. Không thêm SDK, schema hay luồng giao dịch.

## 4. Giải pháp
Dùng tiền VND số nguyên, trạng thái thanh toán `unpaid` lúc tạo đơn, Stripe currency `vnd`; tổng tiền do backend 05 tính. Ghi rõ các trường, điều kiện webhook và điểm cần 05 xác nhận. Đưa biến test vào `.env.example` nhưng không có secret.

## 5. Phương án khác
Không tái định nghĩa hợp đồng API hiện hữu. Không tự coi trạng thái đơn `pending_payment` là enum đã được cả nhóm duyệt; ghi đây là giá trị đề xuất để 05 xác nhận.

## 6. Tác động
Tài liệu mới cho gói 05/06 và placeholder cấu hình trong `.env.example`; không đổi runtime.

## 7. Rủi ro
Enum trạng thái đơn chưa được gói 05 xác nhận. Tên biến chỉ là hợp đồng cấu hình và chưa được code ánh xạ vào Laravel services.

## 8. Kiểm chứng
Đối chiếu đơn mẫu với workbook; kiểm JSON parse, placeholder không có secret; chạy `scripts/notes-index.ps1 -Check` và `scripts/check.ps1` nếu môi trường hỗ trợ.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-24
Approval Source: Người dùng làm rõ “cái đó tính sau vì đây là task của tôi đảm nhiệm”, cho phép chốt hợp đồng task 06.01 trong phạm vi gói 06; phần phối hợp với 05 để sau.
Comments: Dùng `pending_payment` / `unpaid` làm trạng thái mẫu cho gói 06 và tiếp tục ghép với 05 sau.
Scope of Rejection: -

## 10. Next Action
Đã đồng bộ hợp đồng với mock Task 05 và giữ backend/API shape theo tab CSDL & API Contract; dùng mapping khi gói 05 nối API.
