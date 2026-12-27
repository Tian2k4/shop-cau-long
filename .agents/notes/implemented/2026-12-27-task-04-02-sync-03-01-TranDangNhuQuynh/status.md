# Implementation Status: Task 04.02 · Đồng bộ storefront cũ với Task 03.01

ID: 2026-12-27-task-04-02-sync-03-01-TranDangNhuQuynh
Status: blocked
Git: local_only
Owner: Trần Đặng Như Quỳnh
Last Updated: 2026-12-27

## Completed
- Đọc file Task 03 và xác nhận seeder 5 category/24 product trên origin/NguyenThanhTam.
- Tạo local branch `NguyenThanhTam` tracking `origin/NguyenThanhTam`; không commit/push.
- Workbook trên sheet Task 03 vẫn ghi `03.01 = Chưa làm`, trong khi branch đã có migration/seeder/API và implementation note của gói 03. Dùng code/schema đang có để đối chiếu, không suy ra trạng thái hoàn thành từ riêng workbook.
- Khôi phục storefront cũ trên branch làm giao diện duy nhất được mount.
- Mirror chính xác 5 category/24 product từ seeder; dùng adapter chung cho fallback mock và API.
- Build frontend thành công.

## In Progress
- Chờ xác nhận/sửa dữ liệu giá Task 03 để khuyến mãi hợp lệ; frontend không hiển thị discount cao hơn giá thường.

## Blocked
- Task 03 cần xác nhận/sửa 8 giá `discount_price > price`; nếu không UI sẽ không hiển thị chúng như giá khuyến mãi. Lỗi được ghi trong `BUG-TAM-005`.

## Validation
| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Task 03 schema/source | PASS | Đã đọc migration, model, controller, seeder và `docs/product-api.md` trên branch. |
| Proposal gate | PASS | `scripts/notes-index.ps1 -Gate 2026-12-27-task-04-02-sync-03-01-TranDangNhuQuynh`. |
| Mock seed alignment | PASS | Node comparison với `DatabaseSeeder.php`: đúng 5 category và đủ 24 product cùng slug, giá, stock, specs, keys. |
| Seed discount invariant | FAIL | 8 record có `discount_price > price`, đã ghi `BUG-TAM-005`; không sửa backend thuộc Task 03. |
| Frontend build | PASS | `pnpm build`, Vite build thành công. |
| API runtime | NOT_RUN | Laravel không chạy tại `127.0.0.1:8000`; storefront dùng mock fallback. |
| Notes consistency | PASS | `scripts/notes-index.ps1 -Check`: 14 proposals, 5 bugs. |
| Project review | PASS | Giữ nguyên UI cũ/Admin/status, không mount thêm page; data adapter khớp schema. |

## Deviations From Plan
- UI mới từ lượt trước sẽ được hoàn tác; storefront cũ của branch là UI duy nhất sử dụng.

## Decisions Made During Implementation
- Không đổi backend/schema; dùng seeder Task 03 làm nguồn data mirror.
- Adapter chỉ áp dụng giá khuyến mãi khi `discount_price < price`; không để seed sai tạo giá sale cao hơn giá thường.

## Next Actions
- Owner Task 03 xác nhận/sửa 8 giá khuyến mãi seed trước khi UI hiển thị chúng.
- Chạy API runtime check khi Laravel/PostgreSQL local hoạt động.
