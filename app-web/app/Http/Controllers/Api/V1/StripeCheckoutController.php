<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\StripeCheckoutService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

class StripeCheckoutController extends Controller
{
    public function __invoke(string $orderCode, StripeCheckoutService $checkout): JsonResponse
    {
        abort_unless(app()->environment(['local', 'testing']), 404);

        $order = config("demo-orders.orders.{$orderCode}");
        abort_unless(is_array($order), 404, 'Không tìm thấy đơn demo.');
        abort_unless(($order['status'] ?? null) === 'pending_payment', 422, 'Đơn chưa ở trạng thái chờ thanh toán.');

        $items = $order['items'] ?? [];
        if (! is_array($items) || $items === []) {
            return response()->json(['message' => 'Đơn hàng không có sản phẩm hợp lệ.'], 422);
        }

        $totalAmount = 0;
        foreach ($items as $item) {
            if (
                ! is_array($item)
                || ! is_string($item['product_name'] ?? null)
                || ! is_int($item['unit_price'] ?? null)
                || $item['unit_price'] < 1
                || ! is_int($item['quantity'] ?? null)
                || $item['quantity'] < 1
                || $item['unit_price'] > intdiv(PHP_INT_MAX - $totalAmount, $item['quantity'])
            ) {
                return response()->json(['message' => 'Dữ liệu sản phẩm của đơn demo không hợp lệ.'], 422);
            }

            $totalAmount += $item['unit_price'] * $item['quantity'];
        }

        if (! Schema::hasTable('payments')) {
            return response()->json(['message' => 'Chưa chạy migration lưu thanh toán.'], 503);
        }
        if (! str_starts_with((string) config('services.stripe.secret'), 'sk_test_')) {
            return response()->json(['message' => 'Stripe test chưa được cấu hình.'], 503);
        }

        try {
            $payment = Payment::query()->firstOrNew(['order_id' => $order['id']]);
            $payment->fill([
                'amount' => $totalAmount,
                'currency' => 'vnd',
                'status' => 'pending',
            ])->save();

            $session = $checkout->createSession($orderCode, $items, $totalAmount);
            $payment->stripe_session_id = $session['id'];
            $payment->stripe_payment_intent_id = null;
            $payment->save();
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return response()->json(['message' => 'Không tạo được phiên Stripe Checkout test.'], 502);
        } catch (InvalidArgumentException $exception) {
            report($exception);

            return response()->json(['message' => 'Stripe test chưa được cấu hình hợp lệ.'], 503);
        } catch (RuntimeException $exception) {
            report($exception);

            return response()->json(['message' => 'Stripe không trả về phiên Checkout hợp lệ.'], 502);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json(['message' => 'Không thể lưu phiên thanh toán demo.'], 503);
        }

        return response()->json([
            'checkout_url' => $session['url'],
            'session_id' => $session['id'],
            'order_code' => $orderCode,
            'total_amount' => $totalAmount,
            'currency' => 'vnd',
        ]);
    }
}
