# Proposal: Task 06.04 · Trang kết quả thanh toán

## Metadata
ID: 2026-12-30-task-06-04-payment-result-page-NguyenHuuThanhTung
Author: Codex
Owner: Nguyễn Hữu Thanh Tùng
Created: 2026-12-30
Status: approved
Area: React payment result and authenticated Laravel payment status API
Architecture Impact: adds a result route that reads authoritative order/payment state from Laravel
Overrides: none
Related Bugs: none

## 1. Vấn đề
Người mua quay về từ Stripe cần biết trạng thái thanh toán thật; query string callback không chứng minh đơn đã trả tiền.

## 2. Hiện trạng
- Checkout callback trỏ về `/payment/result` và mang order ID/session ID.
- Backend lưu trạng thái order/payment được cập nhật sau khi xác minh Stripe.
- React chưa có result page dùng API payment status.

## 3. Mục tiêu và phạm vi
- Hiển thị kết quả thành công/hủy và trạng thái pending, paid, failed hoặc expired.
- Đọc trạng thái từ Laravel, kiểm tra quyền chủ đơn và session binding.
- Poll có giới hạn, hỗ trợ refresh thủ công và giữ URL qua đăng nhập.

## 4. Giải pháp
- Thêm authenticated `GET /api/v1/orders/{order}/payment-status`.
- Tạo React page `/payment/result` dựa trên dữ liệu API; query callback chỉ dùng để chọn order/session.
- Dùng local-path validation khi giữ return URL đăng nhập.

## 5. Kiểm chứng
- PHP lint/Pint, frontend build và notes checks.
- Không gọi Stripe thật; PHPUnit chưa chạy.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-30
Approval Source: “đọc file excel và làm tiếp 2 task 06.04 và task 06.05 nhe”
Comments: Đối chiếu sheet 06 trong workbook mở ở Google Sheets; task 06.04 là màn kết quả thành công/hủy đọc trạng thái Laravel.
Scope of Rejection: -
