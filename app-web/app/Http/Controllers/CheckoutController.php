<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Services\StripeCheckoutSessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class CheckoutController extends Controller
{
    public function store(Request $request, Order $order, StripeCheckoutSessionService $stripe): JsonResponse
    {
        if ((int) $order->user_id !== (int) $request->user()->getKey()) {
            abort(403, 'Bạn không có quyền thanh toán đơn hàng này.');
        }

        if ($order->status !== Order::STATUS_PENDING) {
            return response()->json(['message' => 'Đơn hàng không còn ở trạng thái chờ thanh toán.'], 409);
        }

        try {
            $stripe->assertTestConfiguration();
        } catch (RuntimeException) {
            return response()->json(['message' => 'Thanh toán Stripe test chưa được cấu hình.'], 503);
        }

        $order->loadMissing('items');

        if ($order->items->isEmpty() || (int) $order->total_amount <= 0) {
            return response()->json(['message' => 'Đơn hàng không có sản phẩm hoặc tổng tiền không hợp lệ.'], 422);
        }

        $calculatedTotal = 0;
        foreach ($order->items as $item) {
            if ((int) $item->unit_price <= 0 || (int) $item->quantity <= 0) {
                return response()->json(['message' => 'Dữ liệu sản phẩm trong đơn hàng không hợp lệ.'], 422);
            }

            $calculatedTotal += (int) $item->unit_price * (int) $item->quantity;
        }

        if ($calculatedTotal !== (int) $order->total_amount) {
            return response()->json(['message' => 'Tổng tiền đơn hàng không khớp với chi tiết sản phẩm.'], 409);
        }

        $attempt = DB::transaction(function () use ($order, $calculatedTotal): array {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->getKey());
            if ($lockedOrder->status !== Order::STATUS_PENDING) {
                return ['error' => 'order_not_pending'];
            }

            $pending = $lockedOrder->payments()->where('status', Payment::STATUS_PENDING)->first();
            if ($pending) {
                return $pending->checkout_url
                    ? ['existing' => $pending]
                    : ['payment' => $pending];
            }

            return ['payment' => $lockedOrder->payments()->create([
                'amount' => $calculatedTotal,
                'currency' => 'vnd',
                'status' => Payment::STATUS_PENDING,
            ])];
        });

        if (($attempt['error'] ?? null) === 'order_not_pending') {
            return response()->json(['message' => 'Đơn hàng không còn ở trạng thái chờ thanh toán.'], 409);
        }

        if (isset($attempt['existing'])) {
            return response()->json([
                'payment_id' => $attempt['existing']->getKey(),
                'checkout_url' => $attempt['existing']->checkout_url,
                'order_code' => $order->order_code,
            ]);
        }

        /** @var Payment $payment */
        $payment = $attempt['payment'];

        try {
            $session = $stripe->createSession($order, $payment);
        } catch (Throwable) {
            // The remote session may have been created before a network timeout.
            // Retrying the same payment uses the same Stripe idempotency key.
            Log::warning('Stripe Checkout Session creation failed.', [
                'order_id' => $order->getKey(),
                'payment_id' => $payment->getKey(),
            ]);

            return response()->json(['message' => 'Không thể khởi tạo phiên thanh toán. Vui lòng thử lại.'], 502);
        }

        $payment->forceFill(['stripe_session_id' => $session['id'], 'checkout_url' => $session['url']])->save();

        return response()->json([
            'payment_id' => $payment->getKey(),
            'checkout_url' => $session['url'],
            'order_code' => $order->order_code,
        ], 201);
    }
}
