# Implementation Status: Task 04.03 · Lưới và thẻ sản phẩm

ID: 2026-12-30-task-04-03-product-card-TranDangNhuQuynh
Status: completed
Git: local_only
Owner: Trần Đặng Như Quỳnh
Last Updated: 2026-12-30

## Completed
- Đối chiếu tiêu chí 04.03 đã lưu trong repo và kiểm tra hiện trạng storefront.
- Đọc workbook local read-only, sheet `04 Giao diện cửa hàng`, row 6; xác nhận dependency 04.02 và tiêu chí desktop/mobile.
- Tạo proposal, plan và status theo chỉ thị trực tiếp của người dùng.
- `ProductArt` hiển thị `thumbnail_url` nếu tải được, nếu thiếu/lỗi thì giữ vector fallback cục bộ; media card vuông ở mobile.
- `ProductCard` có badge Hết hàng khi stock bằng 0 và badge Khuyến mãi khi giá sale hợp lệ; giữ điều kiện disable thêm giỏ khi hết hàng.
- CSS grid hiện có 4 cột desktop, 2 cột dưới 1100px và 1 cột dưới 560px; giữ tại 360px.
- Cập nhật mock Gói 04 cho ba sản phẩm (`Aero 88`, `Thunder Speed`, `Control 66`) với `0 < discount_price < price`; không sửa seed Gói 03.
- Xác nhận logic UI hiện giá sale và badge Khuyến mãi khi `product.old !== null`, đồng thời gạch ngang giá gốc.
- Đã kiểm tra trực quan bằng Edge headless trên desktop và 360px.
- Headless Edge tại `http://localhost:5173`: 3 badge khuyến mãi; computed colors `rgb(222, 244, 241)` / `rgb(17, 100, 87)`; giá gốc `line-through`; nhãn Hết hàng hiển thị.
- Mô phỏng API trả URL ảnh lỗi và thumbnail rỗng: ảnh lỗi được thay bằng vector fallback; URL rỗng render vector fallback.
- Viewport 360px: grid 1 cột, `document.documentElement.scrollWidth = 345` (không tràn ngang); vùng ảnh vuông (`width / height = 1.0`).

## In Progress
- Không có.

## Blocked
- Không có.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Frontend build | PASS | `pnpm build` sau chỉnh màu badge; Vite build thành công. |
| Repo check | PASS | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check.ps1`; PHP syntax 32 files, Composer valid, PHPUnit 7 tests/19 assertions passed, notes consistency passed. OpenSSL/SQLite extensions chỉ bật tạm cho tiến trình check. |
| Discount mock invariant | PASS | Ba sản phẩm có `0 < discount_price < price`; chỉ sửa `frontend/src/data/mockProducts.js`. |
| Badge và giá gạch ngang | PASS | Review code: `old` chỉ có khi giá sale hợp lệ; card hiển thị badge và giá gốc gạch ngang. |
| Ảnh fallback/lưới responsive | PASS | Headless Edge: ảnh lỗi và URL rỗng đều hiện vector; vùng ảnh vuông; grid một cột ở 360px, scrollWidth 345px. |
| Headless browser acceptance | PASS | Edge headless kiểm tra danh sách thật và fixture API có ảnh lỗi: 3 sale badges đúng màu, giá gốc gạch ngang, hết hàng, ảnh vuông/fallback; 360px grid 1 cột và scrollWidth 345. |
| Notes consistency | PASS | `scripts/notes-index.ps1 -Check`. |
| Approval gate | PASS | `scripts/notes-index.ps1 -Gate 2026-12-30-task-04-03-product-card-TranDangNhuQuynh`. |
| Project review | PASS | Thay đổi đúng scope React UI/mock; không sửa seed/API của Gói 03. |
| Git whitespace check | NOT_RUN | Chạy lại sau cập nhật cuối. |

## Deviations From Plan
- Chưa có.

## Decisions Made During Implementation
- Giữ dữ liệu giá Task 03 nguyên trạng; chỉ gắn badge khuyến mãi khi `discount_price` hợp lệ và thấp hơn `price`.
- Ba mock discount đã điều chỉnh để hỗ trợ demo badge khuyến mãi; các giá sale không hợp lệ còn lại không hiển thị như khuyến mãi.

## Next Actions
- Không còn bước kiểm tra bắt buộc; task sẵn sàng bàn giao.
