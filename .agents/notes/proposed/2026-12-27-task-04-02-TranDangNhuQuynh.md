# Proposal: Task 04.02 · Chuẩn hóa cửa hàng React và dữ liệu mock

## Metadata
ID: 2026-12-27-task-04-02-TranDangNhuQuynh
Author: agent
Owner: Trần Đặng Như Quỳnh
Created: 2026-12-27
Status: approved
Area: frontend/src (Gói 04 · Task 04.02)
Architecture Impact: React storefront CSS, shared components, pathname navigation, PostgreSQL-shaped mock data; không đổi backend/API/database
Overrides: none
Related Bugs: none

## 1. Vấn đề
Phần storefront trong workspace hiện chưa đáp ứng đầy đủ chỉ thị mới cho Task 04.02: `/` phải dẫn vào danh sách sản phẩm, dữ liệu phải có 12–16 sản phẩm và đủ danh mục, bộ component phải ở `components/common/`, CSS phải dùng palette chuẩn và responsive product grid, ảnh cần fallback. Các file mới từ triển khai trước còn song song với preview cũ trong `main.jsx`.

## 2. Hiện trạng
- `main.jsx` vẫn chứa storefront preview và dữ liệu riêng theo query `?product=`; đồng thời import `ProductPages` nhưng chưa render vào App.
- `ProductPages.jsx` có pathname list/detail nhưng danh sách mới hiển thị các liên kết đơn giản; không có product grid/ảnh.
- `mockProducts.js` có 11 sản phẩm, 8 danh mục, thiếu Ống cầu; ảnh dùng chung placeholder cục bộ.
- Các primitive đang nằm trực tiếp trong `components/`; Button chưa có loading/danger đầy đủ, Input chưa có dòng lỗi, ErrorState action chưa đảm bảo nút thử lại.
- `styles.css` import `storefront-base.css`, trong đó còn CSS toàn cục và một layout preview riêng; `main.jsx` nạp cả hai stylesheet.
- Có proposal/status cũ cho Task 04.02 ngày 26/12. Giữ nguyên lịch sử; chỉ thị trực tiếp ngày 27/12 xác định phạm vi cập nhật lần này.
- Bảng công việc `.xlsx` được đọc read-only bằng Python standard library, không chạy macro. Sheet `04 Giao diện cửa hàng`, row 5 xác nhận Task 04.02 (FE), phụ thuộc 04.01 và 03.01, đầu ra route/layout/mock, nghiệm thu chuyển list/detail không cần API. Row 6 ghi Task 04.03 (lưới, ảnh, badge) là task riêng chưa làm; chỉ các yêu cầu lưới/fallback được người dùng nêu trực tiếp trong chỉ thị 27/12 được thực hiện ở lần này. Quy chuẩn layout được đối chiếu thêm với `docs/04-01-storefront-wireframes.md`.

## 3. Mục tiêu và phạm vi
Owner Trần Đặng Như Quỳnh; Task 04.02 theo chỉ thị ngày 27/12:
- Chuẩn hóa token CSS, typography, container 1200px và lưới 4/2/1 cột; không tràn ngang tại 360px.
- Có 7 component dùng chung dưới `frontend/src/components/common/`: Button, Input, Card, Badge, LoadingState, EmptyState, ErrorState.
- Dữ liệu `categories` và `products` có đúng trường được yêu cầu, 12–16 mặt hàng phủ đủ vợt, giày, áo nam/nữ, quần nam/nữ, váy nữ, tất, cuốn cán, dây cước và ống cầu; tối thiểu 2 sản phẩm stock 0.
- Dùng `Header`, `Footer`, App và pathname navigation giữa `/` hoặc `/products` và `/products/:id`, với dữ liệu mock; ảnh có fallback cục bộ.
- Giữ `/status` health check nếu có thể làm mà không ảnh hưởng storefront.

Ngoài phạm vi: API/Laravel/DB seed, auth, giỏ hàng/đặt hàng/thanh toán/email/chatbot, và phần Task 04.03 chưa được chỉ thị trực tiếp như lọc/tìm kiếm hoặc tích hợp dữ liệu thật.

## 4. Giải pháp
- Dọn entry point để render một storefront React nhất quán; `/` và `/products` cùng mở danh sách, `/products/:id` mở chi tiết theo ID hoặc slug, `/status` giữ health UI.
- Tạo component trong `components/common/`; dùng semantic attributes, label/error IDs và action retry rõ ràng.
- Dùng CSS variables theo palette được giao; component/layout dùng class namespace storefront, `min-width: 0`, breakpoints và overflow-x guard.
- Render thẻ sản phẩm dạng lưới từ `products`; hiển thị giá, tồn kho, badge giảm giá/hết hàng; `onError` chuyển một lần sang `/product-placeholder.svg`.
- Dùng `categories` và `products` export đúng tên. Mỗi product chỉ có đúng các cột yêu cầu; category có đúng bốn cột yêu cầu.
- Không thêm dependency.

## 5. Phương án khác
- Giữ preview cũ và thêm đường route song song: loại vì entry point hiện không render trang mới, tạo hành vi hai storefront không nhất quán.
- Cài router dependency: không cần cho hai route list/detail; điều hướng pathname bằng link chuẩn và `popstate`.
- Ảnh ngoài làm fallback: không chọn vì phụ thuộc mạng; dùng asset local.

## 6. Tác động
Chỉ thay đổi frontend React, mock data và ghi chú workflow của Task 04.02. Không gọi API/backend, không thay schema hay dependencies. Giá trong mock là integer VND; `specs` là JSON object.

## 7. Rủi ro
- ID category và chi tiết specs là dữ liệu minh họa, cần đối chiếu API thật khi tích hợp.
- SPA deep link cần server fallback về entry point ở môi trường deploy; build Vite không xác nhận cấu hình hosting.
- Task 04.02 và 04.03 là các dòng riêng trong workbook; chỉ làm phần 04.03 mà người dùng đã nêu trực tiếp (lưới responsive và ảnh fallback), không triển khai phần tìm/lọc hay API.

## 8. Kiểm chứng
- `pnpm build` trong `frontend/` thành công.
- Kiểm mã dữ liệu đủ 12–16 products, đúng keys, đủ category groups và ít nhất 2 stock bằng 0.
- Kiểm route `/`, `/products`, `/products/:id`, `/status` qua dev server nếu môi trường hỗ trợ.
- Kiểm source CSS cho breakpoints 4/2/1, token chuẩn và overflow; ghi rõ nếu không có trình duyệt để quan sát 360px.
- Chạy `scripts/notes-index.ps1 -Check`; project review theo yêu cầu và note.

## 9. Human Review
Decision: Approved
Reviewer: user (chat)
Review Date: 2026-12-27
Approval Source: “Thực hiện đúng quy trình Proposal (tạo file `.agents/notes/proposed/2026-12-27-task-04-02-TranDangNhuQuynh.md`, tự ghi nhận duyệt triển khai, tạo `plan.md` và `status.md` trong `.agents/notes/implemented/2026-12-27-task-04-02-TranDangNhuQuynh/`) rồi triển khai **Task 04.02** vào `frontend/src/` theo đúng các yêu cầu sau:”
Comments: Chỉ thị trực tiếp cho phép triển khai toàn bộ các yêu cầu tiếp theo trong cùng tin nhắn.
Scope of Rejection: -

## 10. Next Action
Proposal đã được duyệt theo chỉ thị trực tiếp. Thực hiện plan/status, triển khai trong `frontend/src/`, chạy build và project review.
