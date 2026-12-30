<!doctype html>
<html lang="vi">
<body>
    <h1>Thanh toán thành công</h1>
    <p>Xin chào {{ $order->shipping_name }},</p>
    <p>Shop đã nhận thanh toán cho đơn hàng <strong>{{ $order->order_code }}</strong>.</p>
    <ul>
        @foreach ($order->items as $item)
            <li>{{ $item->product_name }} × {{ $item->quantity }} — {{ number_format($item->unit_price * $item->quantity, 0, ',', '.') }}₫</li>
        @endforeach
    </ul>
    <p>Tổng đơn hàng: <strong>{{ number_format($order->total_amount, 0, ',', '.') }}₫</strong></p>
    <p>Cảm ơn bạn đã mua sắm tại Shop Cầu Lông.</p>
</body>
</html>
