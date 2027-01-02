<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with('items')
            ->latest()
            ->get();

        return response()->json(['orders' => $orders]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shipping_name' => ['required', 'string', 'max:255'],
            'shipping_phone' => ['required', 'string', 'max:30'],
            'shipping_address' => ['required', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $order = DB::transaction(function () use ($request, $validated) {
            $cart = Cart::where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->with('items')
                ->first();

            if (! $cart || $cart->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Giỏ hàng đang trống, không thể tạo đơn hàng.'],
                ]);
            }

            $productIds = $cart->items->pluck('product_id')->all();
            $products = Product::whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $totalAmount = 0;
            $orderItemsData = [];

            foreach ($cart->items as $cartItem) {
                $product = $products->get($cartItem->product_id);

                if (! $product || ! $product->is_active || $product->stock < $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => ["Sản phẩm {$product?->name} không đủ tồn kho."],
                    ]);
                }

                $unitPrice = $product->sellingPrice();
                $lineTotal = $unitPrice * $cartItem->quantity;
                $totalAmount += $lineTotal;
                $product->decrement('stock', $cartItem->quantity);

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $unitPrice,
                    'quantity' => $cartItem->quantity,
                ];
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'order_code' => $this->generateOrderCode(),
                'status' => Order::STATUS_PENDING,
                'stock_reserved' => true,
                'total_amount' => $totalAmount,
                'shipping_name' => $validated['shipping_name'],
                'shipping_phone' => $validated['shipping_phone'],
                'shipping_address' => $validated['shipping_address'],
                'note' => $validated['note'] ?? null,
            ]);

            $order->items()->createMany($orderItemsData);
            $cart->items()->delete();

            return $order->load('items');
        });

        return response()->json(['order' => $order], 201);
    }

    public function show(Request $request, Order $order): JsonResponse
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403, 'Bạn không có quyền xem đơn hàng này.');
        }

        return response()->json(['order' => $order->load('items')]);
    }

    private function generateOrderCode(): string
    {
        return 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
    }
}
