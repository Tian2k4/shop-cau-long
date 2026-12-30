<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request->user()->id);

        return response()->json($this->formatCart($cart));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $cart = $this->getOrCreateCart($request->user()->id);

        $existingItem = $cart->items()->where('product_id', $product->id)->first();
        $newQuantity = ($existingItem ? $existingItem->quantity : 0) + $validated['quantity'];

        if (! $product->is_active || $product->stock < 1 || $newQuantity > $product->stock) {
            return response()->json([
                'message' => 'Sản phẩm hiện không thể mua hoặc số lượng yêu cầu vượt quá tồn kho.',
                'available_stock' => $product->stock,
            ], 422);
        }

        if ($existingItem) {
            $existingItem->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'product_id' => $product->id,
                'quantity' => $newQuantity,
            ]);
        }

        return response()->json($this->formatCart($cart->fresh()), 201);
    }

    public function update(Request $request, CartItem $cartItem): JsonResponse
    {
        if ($cartItem->cart->user_id !== $request->user()->id) {
            abort(403, 'Bạn không có quyền chỉnh sửa mục giỏ hàng này.');
        }

        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $product = $cartItem->product;
        if (! $product->is_active || $product->stock < 1 || $validated['quantity'] > $product->stock) {
            return response()->json([
                'message' => 'Sản phẩm hiện không thể mua hoặc số lượng yêu cầu vượt quá tồn kho.',
                'available_stock' => $product->stock,
            ], 422);
        }

        $cartItem->update(['quantity' => $validated['quantity']]);

        return response()->json($this->formatCart($cartItem->cart->fresh()));
    }

    public function destroy(Request $request, CartItem $cartItem): JsonResponse
    {
        if ($cartItem->cart->user_id !== $request->user()->id) {
            abort(403, 'Bạn không có quyền xóa mục giỏ hàng này.');
        }

        $cart = $cartItem->cart;
        $cartItem->delete();

        return response()->json($this->formatCart($cart->fresh()));
    }

    private function getOrCreateCart(int $userId): Cart
    {
        return Cart::firstOrCreate(['user_id' => $userId]);
    }

    private function formatCart(Cart $cart): array
    {
        $cart->load('items.product.category');

        $items = $cart->items->map(function (CartItem $item) {
            $product = $item->product;

            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'name' => $product->name,
                'category' => $product->getRelation('category')?->name ?? $product->getRawOriginal('category'),
                'unit_price' => $product->sale_price,
                'quantity' => $item->quantity,
                'available_quantity' => $product->stock,
                'subtotal' => $product->sale_price * $item->quantity,
            ];
        })->values();

        return [
            'id' => $cart->id,
            'items' => $items,
            'total_amount' => $items->sum('subtotal'),
        ];
    }
}
