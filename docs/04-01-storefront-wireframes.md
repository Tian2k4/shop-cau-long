# Task 04.01 · Phác giao diện cửa hàng

Nguồn: [bảng công việc nhóm 6767, tab 04 Giao diện cửa hàng](https://docs.google.com/spreadsheets/d/13pU_JfhK9rrpBzBGxPURFdY7lr8DabWd/edit). Bản đọc ngày 21/12/2026: gói 04 đã được chọn nhưng ô tên người nhận còn trống. Đây là bản phác để nhóm duyệt trước khi triển khai 04.02–04.05.

## Danh sách sản phẩm

Desktop (từ 1024 px, nội dung rộng tối đa 1200 px):

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Logo Shop cầu lông       Danh mục / Tìm kiếm         Giỏ hàng · Tài khoản   │
├──────────────────────────────────────────────────────────────────────────────┤
│ Cửa hàng đồ cầu lông                    [Ô tìm sản phẩm                 🔍] │
│ ┌─ Bộ lọc (cột trái) ───┐ ┌─ Kết quả ────────────────────────────────────┐ │
│ │ Danh mục              │ │ Số sản phẩm                     Sắp xếp [⌄] │ │
│ │ Khoảng giá            │ │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │ │
│ │ Còn hàng              │ │ │  ẢNH   │ │  ẢNH   │ │  ẢNH   │ │  ẢNH   │ │ │
│ │ [Áp dụng] [Xóa lọc]   │ │ │ Tên    │ │ Tên    │ │ Tên    │ │ Tên    │ │ │
│ └───────────────────────┘ │ │ Giá    │ │ Giá    │ │ Giá    │ │ Giá    │ │ │
│                           │ │ Tồn kho│ │ Tồn kho│ │ Tồn kho│ │ Tồn kho│ │ │
│                           │ │[Thêm giỏ] ······························· │ │
│                           │ └────────┘ └────────┘ └────────┘ └────────┘ │ │
│                           └───────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile (360 px):

```text
┌────────────────────────────┐
│ Logo          Giỏ · Tài khoản│
│ [Tìm sản phẩm           🔍] │
│ [Bộ lọc ▾]   [Sắp xếp ▾]   │
│ 12 sản phẩm                 │
│ ┌────────────────────────┐ │
│ │ ẢNH cùng tỷ lệ          │ │
│ │ Tên sản phẩm            │ │
│ │ Giá · Giá giảm (nếu có) │ │
│ │ Còn hàng / Hết hàng     │ │
│ │ [Thêm vào giỏ]          │ │
│ └────────────────────────┘ │
│ ┌──── Thẻ tiếp theo ─────┐ │
└────────────────────────────┘
```

Ở tablet dùng hai cột sản phẩm; desktop bốn cột; mobile một cột. Bộ lọc ở mobile mở trong vùng thu gọn dưới ô tìm kiếm để không chiếm màn hình lúc xem sản phẩm. Ảnh sản phẩm có cùng tỷ lệ và luôn nằm đầu thẻ. Giá hiện rõ dưới tên; giá giảm, nếu có, là giá nổi bật và giá gốc có gạch ngang. Nhãn tồn kho có chữ, không chỉ dùng màu. Nút **Thêm vào giỏ** ở cuối mỗi thẻ; khi hết hàng hiện nút vô hiệu hóa với chữ **Hết hàng**.

## Chi tiết sản phẩm

Desktop:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Header chung · Tìm kiếm · Giỏ hàng                                          │
│ Trang chủ / Danh mục / Tên sản phẩm                                          │
│ ┌─ Ảnh sản phẩm lớn ───────┐ ┌─ Thông tin mua ────────────────────────────┐ │
│ │                          │ │ Tên sản phẩm                                │ │
│ │        ẢNH CHÍNH         │ │ Giá · Giá giảm (nếu có)                     │ │
│ │                          │ │ Còn X sản phẩm / Hết hàng                   │ │
│ │ [ảnh nhỏ] [ảnh nhỏ]      │ │ Số lượng [-] [1] [+]                        │ │
│ └──────────────────────────┘ │ [Thêm vào giỏ]                              │ │
│                              └─────────────────────────────────────────────┘ │
│ Mô tả sản phẩm · Thông số (nếu có)                                          │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile:

```text
┌────────────────────────────┐
│ Header · Giỏ hàng           │
│ ‹ Danh mục / Tên sản phẩm   │
│ ┌────────────────────────┐ │
│ │       ẢNH CHÍNH        │ │
│ └────────────────────────┘ │
│ [ảnh nhỏ] [ảnh nhỏ]        │
│ Tên sản phẩm              │
│ Giá · Giá giảm (nếu có)   │
│ Còn X sản phẩm / Hết hàng │
│ Số lượng [-] [1] [+]      │
│ [Thêm vào giỏ]            │
│ Mô tả · Thông số           │
└────────────────────────────┘
```

Desktop đặt ảnh bên trái và thông tin mua bên phải; mobile xếp ảnh trước thông tin mua. Nút **Thêm vào giỏ** nằm sát giá, tồn kho và số lượng để người dùng kiểm tra trước khi bấm. Khi hết hàng, khóa nút và số lượng. Khi API chưa có ảnh, hiển thị ô thay thế có chữ **Chưa có ảnh**. Mô tả và thông số nằm sau khu vực mua.

## Quy chuẩn để triển khai

- Màu hành động chính `#116457`, hover `#0D5146`; nền trang `#F2F7FA`, thẻ trắng, chữ chính `#172E44`, chữ phụ `#475569`, viền `#CBD5E1`.
- Font Inter, dự phòng `system-ui`; nội dung 16 px, chú thích 14 px, tiêu đề trang 28 px. Khoảng cách dùng 8/16/24/32 px; bo góc 8 px cho nút/ô nhập, 12 px cho thẻ.
- Mọi ô lọc có nhãn; trạng thái đang tải, không có kết quả và lỗi tải cần vùng thông báo riêng. Các nút phải dùng được với bàn phím và có viền focus rõ.
- Gói 04 dựng các component chung ở 04.02. Bản phác này chưa tạo route, mock data, API hay thao tác giỏ hàng. Màu và khoảng cách nên khai báo một lần bằng biến CSS khi triển khai.

## Điểm bàn giao để review

1. Các vị trí và thứ tự thành phần nêu trên là quyết định thiết kế của bản phác 04.01, dùng làm đầu vào cho task 04.02.
2. Khi review bản triển khai, kiểm lại ở màn 360 px và desktop để bảo đảm bố cục không tràn ngang.
3. Tên người phụ trách gói 04 trong bảng đăng ký hiện đang để trống; nhóm cập nhật ô đó trước khi giao các task tiếp theo.
