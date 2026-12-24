# Implementation Plan: Hợp đồng tích hợp task 06.01

ID: 2026-12-24-task-06-01-payment-contract-agent
Proposal: .agents/notes/proposed/2026-12-24-task-06-01-payment-contract-agent.md
Owner: Nguyễn Hữu Thanh Tùng

## Mục tiêu
Tạo đơn mẫu và cấu hình biến môi trường test để gói 05/06 có cơ sở phối hợp task 06.01.

## In Scope
- `docs/06-01-payment-integration-contract.md`: trường đơn, tiền VND, trạng thái và bàn giao.
- `app-web/.env.example`: placeholder cho Stripe test và Mailtrap sandbox.
- `.agents/notes`: proposal, plan và bằng chứng trạng thái task.

## Out of Scope
- Chốt enum đơn thay mặt gói 05.
- Cài SDK, tạo schema/endpoint, tích hợp Stripe/Mailtrap hoặc dùng tài khoản thật.

## Các bước
1. Đối chiếu workbook và code hiện có.
2. Ghi đơn mẫu và bổ sung biến môi trường sandbox rỗng.
3. Kiểm tra tài liệu, notes index và script dự án nếu môi trường đáp ứng.
4. Ghi trạng thái và bàn giao điểm cần gói 05 xác nhận.

## Validation
- Kiểm JSON mẫu parse được và trường tiền là số nguyên.
- Chạy `scripts/notes-index.ps1 -Check`.
- Chạy `scripts/check.ps1` nếu PHP/composer cần thiết có sẵn.

## Dữ liệu / API / cấu hình
Đơn mẫu JSON tài liệu; thêm tên biến rỗng vào `.env.example`. Không sửa `.env`.

## Rollback
Gỡ hai file tài liệu task, proposal/implementation note mới và các dòng placeholder mới trong `.env.example`.
