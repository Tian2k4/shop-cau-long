<?php

namespace App\Services;

use App\Mail\OrderPaidConfirmation;
use App\Models\Order;
use App\Models\Payment;
use App\Models\StripeWebhookEvent;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Throwable;

class StripeWebhookService
{
    private const SIGNATURE_TOLERANCE_SECONDS = 300;

    public function hasWebhookSecret(): bool
    {
        return str_starts_with((string) config('services.stripe.secret'), 'sk_test_')
            && str_starts_with((string) config('services.stripe.webhook_secret'), 'whsec_');
    }

    public function verifySignature(string $payload, ?string $header): bool
    {
        $secret = (string) config('services.stripe.webhook_secret');

        if (! $this->hasWebhookSecret() || $secret === '' || ! is_string($header)) {
            return false;
        }

        $timestamp = null;
        $signatures = [];
        foreach (explode(',', $header) as $part) {
            [$key, $value] = array_pad(explode('=', trim($part), 2), 2, null);
            if ($key === 't' && is_string($value) && ctype_digit($value)) {
                $timestamp = (int) $value;
            } elseif ($key === 'v1' && is_string($value)) {
                $signatures[] = $value;
            }
        }

        if ($timestamp === null || $signatures === []
            || abs(now()->timestamp - $timestamp) > self::SIGNATURE_TOLERANCE_SECONDS) {
            return false;
        }

        $expected = hash_hmac('sha256', $timestamp.'.'.$payload, $secret);
        foreach ($signatures as $signature) {
            if (hash_equals($expected, $signature)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param  array<string, mixed>  $event
     */
    public function processEvent(array $event): bool
    {
        $eventId = $event['id'] ?? null;
        $eventType = $event['type'] ?? null;
        $object = $event['data']['object'] ?? null;

        if (! is_string($eventId) || $eventId === '' || ! is_string($eventType) || ! is_array($object)) {
            throw new RuntimeException('Stripe event is missing required fields.');
        }

        $confirmationOrderId = null;

        try {
            $confirmationOrderId = DB::transaction(function () use ($eventId, $eventType, $object): ?int {
                $sessionId = $object['id'] ?? null;
                $payment = null;
                $order = null;

                if ($this->isCheckoutSessionEvent($eventType)) {
                    if (! is_string($sessionId) || $sessionId === '') {
                        throw new RuntimeException('Checkout Session ID is missing.');
                    }

                    $payment = Payment::query()
                        ->where('stripe_session_id', $sessionId)
                        ->lockForUpdate()
                        ->first();

                    if (! $payment) {
                        throw new RuntimeException('Checkout Session does not match a payment attempt.');
                    }

                    $order = Order::query()->lockForUpdate()->find($payment->order_id);
                    if (! $order || ! $this->sessionMatchesPayment($object, $payment, $order)) {
                        throw new RuntimeException('Checkout Session does not match its order and amount.');
                    }
                }

                StripeWebhookEvent::create([
                    'event_id' => $eventId,
                    'event_type' => $eventType,
                    'order_id' => $order?->getKey(),
                    'processed_at' => now(),
                ]);

                if ($payment && $order) {
                    return $this->applyCheckoutEvent($eventType, $object, $payment, $order)
                        ? (int) $order->getKey()
                        : null;
                }

                return null;
            });
        } catch (QueryException $exception) {
            if (StripeWebhookEvent::query()->where('event_id', $eventId)->exists()) {
                return true;
            }

            throw new RuntimeException('Stripe webhook database operation failed.', previous: $exception);
        }

        if ($confirmationOrderId !== null) {
            $this->sendPaymentConfirmation($confirmationOrderId);
        }

        return false;
    }

    private function isCheckoutSessionEvent(string $eventType): bool
    {
        return in_array($eventType, [
            'checkout.session.completed',
            'checkout.session.async_payment_succeeded',
            'checkout.session.async_payment_failed',
            'checkout.session.expired',
        ], true);
    }

    /** @param array<string, mixed> $object */
    private function sessionMatchesPayment(array $object, Payment $payment, Order $order): bool
    {
        $metadata = $object['metadata'] ?? [];
        $amount = $object['amount_total'] ?? null;
        $currency = strtolower((string) ($object['currency'] ?? ''));

        return is_array($metadata)
            && (string) ($object['client_reference_id'] ?? '') === (string) $order->getKey()
            && (string) ($metadata['order_id'] ?? '') === (string) $order->getKey()
            && (string) ($metadata['order_code'] ?? '') === (string) $order->order_code
            && is_numeric($amount)
            && (int) $amount === (int) $payment->amount
            && (int) $payment->amount === (int) $order->total_amount
            && $currency === strtolower((string) $payment->currency)
            && $currency === 'vnd';
    }

    /** @param array<string, mixed> $object */
    private function applyCheckoutEvent(string $eventType, array $object, Payment $payment, Order $order): bool
    {
        $paymentIntent = $object['payment_intent'] ?? null;
        if (is_string($paymentIntent) && $paymentIntent !== '') {
            $payment->stripe_payment_intent_id = $paymentIntent;
        }

        if ($eventType === 'checkout.session.completed') {
            if (($object['payment_status'] ?? null) !== 'paid') {
                $payment->save();

                return false;
            }

            return $this->markSucceeded($payment, $order);

        }

        if ($eventType === 'checkout.session.async_payment_succeeded') {
            return $this->markSucceeded($payment, $order);
        }

        if ($payment->status === Payment::STATUS_PENDING) {
            $payment->status = $eventType === 'checkout.session.expired'
                ? Payment::STATUS_EXPIRED
                : Payment::STATUS_FAILED;
        }
        $payment->save();

        if ($order->status === Order::STATUS_PAID) {
            return false;
        }

        $hasPendingAttempt = $order->payments()
            ->where('id', '!=', $payment->getKey())
            ->where('status', Payment::STATUS_PENDING)
            ->exists();

        if (! $hasPendingAttempt) {
            $order->status = $payment->status === Payment::STATUS_EXPIRED
                ? Order::STATUS_CANCELLED
                : Order::STATUS_FAILED;
            $order->save();
        }

        return false;
    }

    private function markSucceeded(Payment $payment, Order $order): bool
    {
        $payment->status = Payment::STATUS_SUCCEEDED;
        $payment->save();

        if ($order->status !== Order::STATUS_PAID) {
            $order->status = Order::STATUS_PAID;
            $order->paid_at = now();
            $order->save();

            return true;
        }

        return false;
    }

    private function sendPaymentConfirmation(int $orderId): void
    {
        $order = Order::query()->with(['items', 'user'])->find($orderId);
        if (! $order || ! is_string($order->user?->email) || $order->user->email === '') {
            return;
        }

        try {
            Mail::to($order->user->email)->send(new OrderPaidConfirmation($order));
        } catch (Throwable $exception) {
            Log::warning('Order payment confirmation email could not be sent.', [
                'order_id' => $order->getKey(),
                'reason' => $exception->getMessage(),
            ]);
        }
    }
}
