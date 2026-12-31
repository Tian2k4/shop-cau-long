<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentStatusController extends Controller
{
    public function show(Request $request, Order $order): JsonResponse
    {
        if ((int) $order->user_id !== (int) $request->user()->getKey()) {
            abort(403, 'Bạn không có quyền xem trạng thái thanh toán này.');
        }

        $validated = $request->validate([
            'session_id' => ['nullable', 'string', 'max:255'],
        ]);
        $sessionId = $validated['session_id'] ?? null;
        $query = $order->payments()->latest('id');
        if (is_string($sessionId) && $sessionId !== '') {
            $query->where('stripe_session_id', $sessionId);
        }

        $payment = $query->first();
        if (is_string($sessionId) && $sessionId !== '' && ! $payment) {
            abort(404, 'Không tìm thấy phiên thanh toán của đơn hàng.');
        }

        return response()->json([
            'order' => [
                'id' => $order->getKey(),
                'order_code' => $order->order_code,
                'status' => $order->status,
                'total_amount' => $order->total_amount,
                'paid_at' => $order->paid_at,
            ],
            'payment' => $payment ? [
                'id' => $payment->getKey(),
                'status' => $payment->status,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
            ] : null,
        ]);
    }
}
