<?php

namespace Tests\Feature;

use App\Mail\OrderPaidConfirmation;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class StripePaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    private function createPayment(): array
    {
        config([
            'services.stripe.secret' => 'sk_test_fixture',
            'services.stripe.webhook_secret' => 'whsec_fixture',
        ]);
        $user = User::factory()->create();
        $order = Order::create([
            'user_id' => $user->id, 'order_code' => 'ORD-TEST', 'status' => Order::STATUS_PENDING,
            'total_amount' => 100000, 'shipping_name' => 'Khách',
            'shipping_phone' => '0901234567', 'shipping_address' => 'Hà Nội',
        ]);
        $payment = $order->payments()->create([
            'stripe_session_id' => 'cs_test_fixture', 'amount' => 100000,
            'currency' => 'vnd', 'status' => Payment::STATUS_PENDING,
        ]);

        return [$user, $order, $payment];
    }

    private function event(Order $order, string $type = 'checkout.session.completed'): array
    {
        return [
            'id' => 'evt_fixture', 'type' => $type,
            'data' => ['object' => [
                'id' => 'cs_test_fixture', 'client_reference_id' => (string) $order->id,
                'amount_total' => 100000, 'currency' => 'vnd', 'payment_status' => 'paid',
                'metadata' => ['order_id' => (string) $order->id, 'order_code' => $order->order_code],
            ]],
        ];
    }

    private function webhook(array $event, bool $valid = true, ?int $timestamp = null)
    {
        $payload = json_encode($event, JSON_THROW_ON_ERROR);
        $timestamp ??= now()->timestamp;
        $signature = $valid ? hash_hmac('sha256', $timestamp.'.'.$payload, 'whsec_fixture') : 'invalid';

        return $this->call('POST', '/api/v1/payments/stripe/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => "t={$timestamp},v1={$signature}",
        ], $payload);
    }

    public function test_signed_success_is_idempotent_and_status_is_owner_only(): void
    {
        Mail::fake();
        [$user, $order, $payment] = $this->createPayment();
        $event = $this->event($order);
        $this->webhook($event)->assertOk()->assertJsonPath('duplicate', false);
        $this->webhook($event)->assertOk()->assertJsonPath('duplicate', true);
        $this->assertSame(Order::STATUS_PAID, $order->fresh()->status);
        $this->assertSame(Payment::STATUS_SUCCEEDED, $payment->fresh()->status);
        Mail::assertSent(OrderPaidConfirmation::class, 1);
        $this->actingAs($user)->getJson("/api/v1/orders/{$order->id}/payment-status?session_id=cs_test_fixture")
            ->assertOk()->assertJsonPath('order.status', 'paid');
        $this->actingAs($user)->getJson("/api/v1/orders/{$order->id}/payment-status?session_id=other")
            ->assertNotFound();
        $this->actingAs(User::factory()->create())->getJson("/api/v1/orders/{$order->id}/payment-status")
            ->assertForbidden();
    }

    public function test_invalid_signature_old_timestamp_and_mismatched_amount_do_not_pay(): void
    {
        Mail::fake();
        [, $order, $payment] = $this->createPayment();
        $event = $this->event($order);
        $this->webhook($event, false)->assertStatus(400);
        $this->webhook($event, true, now()->subMinutes(10)->timestamp)->assertStatus(400);
        $event['data']['object']['amount_total'] = 1;
        $this->webhook($event)->assertStatus(500);
        $this->assertSame(Order::STATUS_PENDING, $order->fresh()->status);
        $this->assertSame(Payment::STATUS_PENDING, $payment->fresh()->status);
        $this->assertDatabaseCount('stripe_webhook_events', 0);
        Mail::assertNothingSent();
    }

    public function test_unpaid_completion_waits_for_authoritative_async_result(): void
    {
        Mail::fake();
        [, $order, $payment] = $this->createPayment();
        $event = $this->event($order);
        $event['data']['object']['payment_status'] = 'unpaid';
        $this->webhook($event)->assertOk();
        $this->assertSame(Order::STATUS_PENDING, $order->fresh()->status);
        Mail::assertNothingSent();
        $failed = $this->event($order, 'checkout.session.async_payment_failed');
        $failed['id'] = 'evt_failed';
        $this->webhook($failed)->assertOk();
        $this->assertSame(Order::STATUS_FAILED, $order->fresh()->status);
        $this->assertSame(Payment::STATUS_FAILED, $payment->fresh()->status);
        Mail::assertNothingSent();
    }
}
