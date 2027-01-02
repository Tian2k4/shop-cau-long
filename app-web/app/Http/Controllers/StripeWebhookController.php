<?php

namespace App\Http\Controllers;

use App\Services\StripeWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use JsonException;
use RuntimeException;

class StripeWebhookController extends Controller
{
    public function __invoke(Request $request, StripeWebhookService $stripe): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');

        if (! $stripe->hasWebhookSecret()) {
            return response()->json(['message' => 'Stripe webhook chưa được cấu hình.'], 503);
        }

        if (! $stripe->verifySignature($payload, $signature)) {
            return response()->json(['message' => 'Chữ ký Stripe webhook không hợp lệ.'], 400);
        }

        try {
            $event = json_decode($payload, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return response()->json(['message' => 'Payload Stripe webhook không hợp lệ.'], 400);
        }

        if (! is_array($event)) {
            return response()->json(['message' => 'Payload Stripe webhook không hợp lệ.'], 400);
        }

        try {
            $duplicate = $stripe->processEvent($event);
        } catch (RuntimeException $exception) {
            Log::warning('Stripe webhook could not be reconciled.', [
                'event_id' => $event['id'] ?? null,
                'event_type' => $event['type'] ?? null,
                'reason' => $exception->getMessage(),
            ]);

            return response()->json(['message' => 'Stripe webhook chưa thể đối chiếu với đơn hàng.'], 500);
        }

        return response()->json(['received' => true, 'duplicate' => $duplicate]);
    }
}
