# API danh mục và sản phẩm — Task 03

Base URL local: `http://127.0.0.1:8000/api/v1`

Các API đọc là public. API quản trị yêu cầu Sanctum Bearer Token của tài khoản có `role=admin`; không đưa token thật vào tài liệu hoặc Git.
Postman collection dùng cho gói 01/04/05: [product-api.postman_collection.json](./product-api.postman_collection.json). Response mẫu và giải thích nằm trong tài liệu này. Trước khi chạy request Admin, điền `admin_token`; các ID danh mục/sản phẩm để trống mặc định để tránh sửa/xóa dữ liệu mẫu ngoài ý muốn.
Sản phẩm `is_active=false` không xuất hiện ở API public và không thể thêm/cập nhật vào giỏ hoặc đặt hàng; các thao tác giỏ/đơn sẽ trả `422` nếu sản phẩm bị ẩn sau khi đã thêm vào giỏ.

## Danh mục

### Lấy danh sách

```http
GET /categories
Accept: application/json
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Vợt cầu lông",
      "slug": "vot-cau-long",
      "supports_stringing": true,
      "products_count": 8
    }
  ]
}
```

### Tạo danh mục — Admin

```http
POST /admin/categories
Authorization: Bearer <ADMIN_TOKEN>
Accept: application/json
Content-Type: application/json
```

```json
{
  "name": "Vợt cầu lông",
  "slug": "vot-cau-long",
  "supports_stringing": true
}
```

Thành công: `201 Created`.

```json
{
  "message": "Tạo danh mục thành công.",
  "data": {
    "id": 1,
    "name": "Vợt cầu lông",
    "slug": "vot-cau-long",
    "supports_stringing": true
  }
}
```

`PATCH /admin/categories/{id}` nhận các trường cần đổi. `PUT` yêu cầu `name` và `slug`. Xóa danh mục có sản phẩm trả `409 Conflict`.

## Sản phẩm

### Danh sách, tìm kiếm và lọc

```http
GET /products?q=aero&category=vot-cau-long&min_price=1000000&max_price=3000000&weight=4U&balance=Hơi%20nặng%20đầu&stiffness=Cứng&in_stock=1&sort=low&page=1&per_page=12
Accept: application/json
```

Query parameters tùy chọn:

| Tham số | Ý nghĩa |
|---|---|
| `q` | Tìm trong tên hoặc slug |
| `category` | ID hoặc slug danh mục |
| `min_price`, `max_price` | Khoảng giá bán thực tế; dùng giá khuyến mãi nếu có |
| `weight`, `balance`, `stiffness`, `max_string_tension` | Lọc thông số trong `specs` |
| `in_stock=1` | Chỉ lấy sản phẩm còn hàng |
| `sort=low/high/featured` | Giá tăng dần / giảm dần / mới nhất |
| `page`, `per_page` | Phân trang; mặc định 1 và 12, tối đa 100 sản phẩm/trang |

Thành công: `200 OK`, theo định dạng paginator Laravel:

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "category_id": 1,
      "name": "Aero 88",
      "slug": "aero-88",
      "price": 1890000,
      "discount_price": 1690000,
      "stock": 12,
      "thumbnail_url": null,
      "specs": {
        "weight": "4U",
        "balance": "Cân bằng",
        "stiffness": "Trung bình",
        "max_string_tension": "30 lbs"
      },
      "is_active": true,
      "category": {
        "id": 1,
        "name": "Vợt cầu lông",
        "slug": "vot-cau-long",
        "supports_stringing": true
      }
    }
  ],
  "from": 1,
  "to": 1,
  "per_page": 12,
  "total": 1
}
```

### Danh sách quản trị — Admin

```http
GET /admin/products?q=aero&per_page=20&page=1
Authorization: Bearer <ADMIN_TOKEN>
Accept: application/json
```

`q` tìm theo tên sản phẩm; response là paginator Laravel có `data`, `current_page`, `per_page` và `total`, giống cấu trúc danh sách public. Mặc định `per_page=20`, tối đa 100. Giao diện Admin dùng Bearer Token của phiên đăng nhập hiện tại; không cần dán token thủ công.

### Chi tiết

```http
GET /products/aero-88
Accept: application/json
```

Thành công trả `200 OK` với `{ "data": { ...product } }`. Không tồn tại hoặc sản phẩm bị ẩn trả `404 Not Found`.

### Tạo sản phẩm — Admin

```http
POST /admin/products
Authorization: Bearer <ADMIN_TOKEN>
Accept: application/json
Content-Type: application/json
```

```json
{
  "category_id": 1,
  "name": "Aero 88",
  "slug": "aero-88",
  "price": 1890000,
  "discount_price": 1690000,
  "stock": 12,
  "thumbnail_url": "https://example.com/aero-88.jpg",
  "specs": {
    "weight": "4U",
    "balance": "Cân bằng",
    "stiffness": "Trung bình",
    "max_string_tension": "30 lbs"
  },
  "is_active": true
}
```

Thành công: `201 Created`, body có `message` và `data` là sản phẩm vừa tạo. `thumbnail_url` hiện nhận URL HTTP/HTTPS; API chưa nhận file upload.

`PATCH /admin/products/{id}` nhận các trường cần đổi. Ví dụ đổi tên và tồn kho:

```json
{
  "name": "Aero 88 Pro",
  "stock": 15
}
```

`PUT` yêu cầu các trường bắt buộc `category_id`, `name`, `slug`, `price`, `stock`. `DELETE /admin/products/{id}` xóa sản phẩm và trả `200 OK`.
`specs` nhận object có giá trị chuỗi (tối đa 255 ký tự); các trường phổ biến như `weight` có giới hạn chặt hơn. Giao diện Admin giữ lại khóa thông số riêng của từng danh mục khi cập nhật sản phẩm.

## Lỗi thường gặp

| HTTP | Ý nghĩa |
|---|---|
| `401 Unauthorized` | Chưa gửi hoặc token không hợp lệ |
| `403 Forbidden` | Tài khoản không có role Admin |
| `404 Not Found` | Không tìm thấy sản phẩm/danh mục |
| `409 Conflict` | Không xóa danh mục đang có sản phẩm |
| `422 Unprocessable Entity` | Dữ liệu không hợp lệ; response có object `errors` theo tên trường |

Ví dụ lỗi validation:

```json
{
  "message": "<thông báo validation theo locale>",
  "errors": {
    "price": ["<lỗi validation của price>"],
    "stock": ["<lỗi validation của stock>"]
  }
}
```

Thông báo cụ thể theo locale Laravel; client nên xử lý mã HTTP và các khóa trong `errors`.
