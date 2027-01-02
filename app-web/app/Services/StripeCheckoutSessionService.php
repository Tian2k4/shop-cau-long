<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class StripeCheckoutSessionService
{
    public function assertTestConfiguration(): void
    {
        $secret = (string) config('services.stripe.secret');

        if (! str_starts_with($secret, 'sk_test_')) {
            throw new RuntimeException('Stripe test mode is not configured.');
        }

        if (config('services.stripe.currency', 'vnd') !== 'vnd') {
            throw new RuntimeException('Stripe currency must be VND for this checkout.');
        }

        $frontendUrl = (string) config('app.frontend_url');
        $frontendUrlParts = parse_url($frontendUrl);

        if (! filter_var($frontendUrl, FILTER_VALIDATE_URL)
            || ! is_array($frontendUrlParts)
            || ! in_array($frontendUrlParts['scheme'] ?? null, ['http', 'https'], true)
            || empty($frontendUrlParts['host'])) {
            throw new RuntimeException('Frontend callback URL is not configured.');
        }
    }

    /**
     * @return array{id: string, url: string}
     */
    public function createSession(Order $order, Payment $payment): array
    {
        $this->assertTestConfiguration();

        $frontendUrl = rtrim((string) config('app.frontend_url'), '/');
        $metadata = [
            'order_id' => (string) $order->getKey(),
            'order_code' => $order->order_code,
        ];
        $lineItems = $order->items->map(fn ($item): array => [
            'price_data' => [
                'currency' => 'vnd',
                'product_data' => [
                    'name' => $item->product_name,
                ],
                'unit_amount' => (int) $item->unit_price,
            ],
            'quantity' => (int) $item->quantity,
        ])->values()->all();

        $response = Http::asForm()
            ->acceptJson()
            ->withBasicAuth((string) config('services.stripe.secret'), '')
            ->withHeaders([
                'Idempotency-Key' => 'checkout-payment-'.$payment->getKey(),
            ])
            ->timeout(20)
            ->post('https://api.stripe.com/v1/checkout/sessions', [
                'mode' => 'payment',
                'client_reference_id' => (string) $order->getKey(),
                'line_items' => $lineItems,
                'success_url' => $frontendUrl.'/payment/result?order_id='.$order->getKey().'&session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $frontendUrl.'/payment/result?order_id='.$order->getKey().'&cancelled=1&order_code='.rawurlencode($order->order_code),
                'metadata' => $metadata,
                'payment_intent_data' => [
                    'metadata' => $metadata,
                ],
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Stripe did not create a Checkout Session.');
        }

        $sessionId = $response->json('id');
        $checkoutUrl = $response->json('url');
        $checkoutUrlParts = is_string($checkoutUrl) ? parse_url($checkoutUrl) : false;

        if (! is_string($sessionId)
            || ! is_array($checkoutUrlParts)
            || ($checkoutUrlParts['scheme'] ?? null) !== 'https'
            || ($checkoutUrlParts['host'] ?? null) !== 'checkout.stripe.com') {
            throw new RuntimeException('Stripe returned an invalid Checkout Session response.');
        }

        return [
            'id' => $sessionId,
            'url' => $checkoutUrl,
        ];
    }
}
