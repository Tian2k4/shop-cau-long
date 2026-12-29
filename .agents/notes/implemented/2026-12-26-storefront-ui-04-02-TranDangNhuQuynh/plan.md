# Implementation Plan: Task 04.02 · Nền tảng UI cửa hàng và dữ liệu giả

ID: 2026-12-26-storefront-ui-04-02-TranDangNhuQuynh
Proposal: .agents/notes/proposed/2026-12-26-storefront-ui-04-02-TranDangNhuQuynh.md
Owner: Trần Đặng Như Quỳnh

## Mục tiêu
Tạo UI base, shared layout/components, product routes và mock data đúng schema cho Task 04.02; giữ nguyên preview `/` và health page `/status`.

## In Scope
- `frontend/src/main.jsx`: mount product routes mà không thay thế preview/status hiện có.
- `frontend/src/components/`: Button, Input, Card, Badge, EmptyState, ErrorState, LoadingState, header/footer/layout.
- `frontend/src/pages/`: product list cơ bản và product detail theo mock.
- `frontend/src/data/mockProducts.js`: schema mock và mapping danh mục.
- `frontend/src/styles.css` và stylesheet mới có namespace: palette/task typography/layout cơ bản.

## Out of Scope
- Task 04.03: product card, lưới 4/2/1, nhãn hết hàng/khuyến mãi, image sizing/fallback.
- API/Laravel/schema/migration/seed, cart/order/checkout/auth, dependency mới, nội dung `/` ngoài phần link điều hướng tối thiểu nếu cần.

## Các bước
1. Thêm module mock data khớp schema và category mapping đủ nhóm.
2. Tạo shared UI primitives, header/footer và layout dùng chung.
3. Tạo pathname route list/detail, trang 404 cho ID không tồn tại và giữ `/status` cùng `/`.
4. Bổ sung style component-scoped theo UI contract, kiểm responsive cơ bản.
5. Build frontend, thử deep links và route hiện có; cập nhật status bằng bằng chứng.
6. Project review theo scope Task 04.02 và bàn giao.

## Validation
- `pnpm build` tại `frontend/`.
- HTTP 200 cho `/`, `/products`, `/products/<id>`, `/status` qua Vite; kiểm `mockProducts` schema và component exports.
- Kiểm 360px route mới không tràn ngang nếu có trình duyệt phù hợp; ghi giới hạn nếu chỉ có HTTP/build.
- `scripts/notes-index.ps1 -Check` và `git diff --check`.

## Dữ liệu / API / cấu hình
Mock-only. Không API/backend/migration/config/secret. Không thêm dependency.

## Rollback
Hoàn tác các file frontend được thêm/sửa trong scope task; giữ `.env`, Docker volume, preview server và proposal rộng 04.02–04.03 hiện có.
