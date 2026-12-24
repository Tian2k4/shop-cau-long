<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use RuntimeException;

class StripeCheckoutService
{
    /**
     * @param array<int, array{product_name: string, unit_price: int, quantity: int}> $items
     * @return array{id: string, url: string}
     */
    public function createSession(string $orderCode, array $items, int $totalAmount): array
    {
        $secret = (string) config('services.stripe.secret');
        if (! str_starts_with($secret, 'sk_test_')) {
            throw new InvalidArgumentException('Stripe test credentials are not configured.');
        }

        $frontendUrl = rtrim((string) config('services.stripe.frontend_url'), '/');
        $orderPath = '/orders/'.rawurlencode($orderCode);
        $lineItems = [];
        $calculatedTotal = 0;

        foreach ($items as $index => $item) {
            if ($item['unit_price'] > intdiv(PHP_INT_MAX - $calculatedTotal, $item['quantity'])) {
                throw new RuntimeException('Checkout total is out of range.');
            }

            $calculatedTotal += $item['unit_price'] * $item['quantity'];
            $lineItems["{$index}"] = [
                'price_data' => [
                    'currency' => 'vnd',
                    'product_data' => ['name' => $item['product_name']],
                    'unit_amount' => $item['unit_price'],
                ],
                'quantity' => $item['quantity'],
            ];
        }

        if ($calculatedTotal !== $totalAmount) {
            throw new RuntimeException('Checkout total does not match the server order total.');
        }

        $response = Http::asForm()
            ->withBasicAuth($secret, '')
            ->acceptJson()
            ->timeout(15)
            ->post('https://api.stripe.com/v1/checkout/sessions', [
                'mode' => 'payment',
                'success_url' => $frontendUrl.$orderPath.'?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $frontendUrl.$orderPath.'?checkout=cancelled',
                'client_reference_id' => $orderCode,
                'metadata' => ['order_code' => $orderCode],
                'payment_intent_data' => [
                    'metadata' => ['order_code' => $orderCode],
                ],
                'line_items' => $lineItems,
            ]);

        $response->throw();
        $session = $response->json();

        if (! is_array($session) || ! is_string($session['id'] ?? null) || ! is_string($session['url'] ?? null)) {
            throw new RuntimeException('Stripe returned an invalid Checkout Session.');
        }

        return ['id' => $session['id'], 'url' => $session['url']];
    }
}
