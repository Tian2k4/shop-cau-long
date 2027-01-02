<?php

namespace Tests\Feature;

use App\Mail\OrderPaidConfirmation;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use App\Services\OrderConfirmationService;
use App\Services\StripeWebhookService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class CatalogAndPaymentReliabilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_requires_admin_for_writes_and_hides_inactive_products(): void
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($user)->postJson('/api/v1/admin/categories', [])->assertForbidden();
        $category = $this->actingAs($admin)->postJson('/api/v1/admin/categories', [
            'name' => 'Vợt', 'slug' => 'vot',
        ])->assertCreated()->json('data.id');
        $product = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'category_id' => $category, 'name' => 'Vợt A', 'slug' => 'vot-a',
            'price' => 100000, 'discount_price' => 80000, 'stock' => 2, 'is_active' => true,
        ])->assertCreated()->json('data.id');
        $this->getJson('/api/v1/products')->assertOk()
            ->assertJsonPath('data.0.category.name', 'Vợt');
        $this->actingAs($admin)->deleteJson("/api/v1/admin/categories/{$category}")->assertConflict();
        $this->actingAs($admin)->deleteJson("/api/v1/admin/products/{$product}")->assertOk();
        $this->getJson('/api/v1/products')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_discount_is_snapshotted_and_stock_is_reserved_and_released_once(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Vợt', 'slug' => 'vot', 'category' => 'Vợt',
            'price' => 100000, 'discount_price' => 80000, 'stock' => 3, 'is_active' => true,
        ]);
        $this->actingAs($user)->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 2])
            ->assertCreated()->assertJsonPath('total_amount', 160000);
        $orderId = $this->actingAs($user)->postJson('/api/orders', [
            'shipping_name' => 'Khách', 'shipping_phone' => '0901234567', 'shipping_address' => 'Hà Nội',
        ])->assertCreated()->assertJsonPath('order.total_amount', 160000)->json('order.id');
        $this->assertSame(1, $product->fresh()->stock);
        $order = Order::findOrFail($orderId);
        $order->payments()->create([
            'stripe_session_id' => 'cs_test_expired', 'amount' => 160000, 'currency' => 'vnd',
            'status' => Payment::STATUS_PENDING,
        ]);
        $event = [
            'id' => 'evt_expired', 'type' => 'checkout.session.expired',
            'data' => ['object' => [
                'id' => 'cs_test_expired', 'client_reference_id' => (string) $orderId,
                'amount_total' => 160000, 'currency' => 'vnd',
                'metadata' => ['order_id' => (string) $orderId, 'order_code' => $order->order_code],
            ]],
        ];
        $service = app(StripeWebhookService::class);
        $this->assertFalse($service->processEvent($event));
        $this->assertTrue($service->processEvent($event));
        $this->assertSame(3, $product->fresh()->stock);
        $this->assertSame(Order::STATUS_CANCELLED, $order->fresh()->status);
    }

    public function test_confirmation_failure_remains_pending_and_can_be_retried(): void
    {
        $user = User::factory()->create();
        $order = Order::create([
            'user_id' => $user->id, 'order_code' => 'ORD-MAIL', 'status' => Order::STATUS_PAID,
            'total_amount' => 1000, 'shipping_name' => 'Khách', 'shipping_phone' => '0901234567',
            'shipping_address' => 'Hà Nội',
        ]);
        $order->confirmation_pending_at = now();
        $order->save();
        config(['mail.default' => 'missing-test-mailer']);
        app(OrderConfirmationService::class)->send($order->id);
        $this->assertNotNull($order->fresh()->confirmation_pending_at);
        Mail::fake();
        app(OrderConfirmationService::class)->send($order->id);
        app(OrderConfirmationService::class)->send($order->id);
        Mail::assertSent(OrderPaidConfirmation::class, 1);
        $this->assertNotNull($order->fresh()->email_sent_at);
    }

    public function test_paid_webhook_sends_one_confirmation_and_keeps_reserved_stock(): void
    {
        Mail::fake();
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Vợt', 'slug' => 'vot-paid', 'price' => 100000, 'stock' => 2, 'is_active' => true,
        ]);
        $this->actingAs($user)->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->assertCreated();
        $id = $this->actingAs($user)->postJson('/api/orders', [
            'shipping_name' => 'Khách', 'shipping_phone' => '0901234567', 'shipping_address' => 'Hà Nội',
        ])->assertCreated()->json('order.id');
        $order = Order::findOrFail($id);
        $order->payments()->create([
            'stripe_session_id' => 'cs_test_paid', 'amount' => 100000, 'currency' => 'vnd',
            'status' => Payment::STATUS_PENDING,
        ]);
        $event = [
            'id' => 'evt_paid', 'type' => 'checkout.session.completed',
            'data' => ['object' => [
                'id' => 'cs_test_paid', 'client_reference_id' => (string) $id,
                'amount_total' => 100000, 'currency' => 'vnd', 'payment_status' => 'paid',
                'metadata' => ['order_id' => (string) $id, 'order_code' => $order->order_code],
            ]],
        ];
        $service = app(StripeWebhookService::class);
        $service->processEvent($event);
        $service->processEvent($event);
        $this->assertSame(Order::STATUS_PAID, $order->fresh()->status);
        $this->assertSame(1, $product->fresh()->stock);
        Mail::assertSent(OrderPaidConfirmation::class, 1);
    }

    public function test_checkout_reuses_the_same_pending_session(): void
    {
        config([
            'services.stripe.secret' => 'sk_test_example',
            'services.stripe.currency' => 'vnd',
            'app.frontend_url' => 'http://127.0.0.1:5173',
        ]);
        Http::fake(['api.stripe.com/*' => Http::response([
            'id' => 'cs_test_reuse', 'url' => 'https://checkout.stripe.com/c/pay/test',
        ])]);
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Vợt', 'slug' => 'vot-checkout', 'price' => 100000, 'stock' => 2, 'is_active' => true,
        ]);
        $this->actingAs($user)->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->assertCreated();
        $id = $this->actingAs($user)->postJson('/api/orders', [
            'shipping_name' => 'Khách', 'shipping_phone' => '0901234567', 'shipping_address' => 'Hà Nội',
        ])->assertCreated()->json('order.id');
        $first = $this->actingAs($user)->postJson("/api/v1/orders/{$id}/checkout-session")
            ->assertCreated()->json('payment_id');
        $this->actingAs($user)->postJson("/api/v1/orders/{$id}/checkout-session")
            ->assertOk()->assertJsonPath('payment_id', $first);
        Http::assertSentCount(1);
    }

    public function test_scheduled_expiration_releases_abandoned_order_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Vợt', 'slug' => 'vot-abandoned', 'price' => 100000, 'stock' => 2, 'is_active' => true,
        ]);
        $this->actingAs($user)->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->assertCreated();
        $id = $this->actingAs($user)->postJson('/api/orders', [
            'shipping_name' => 'Khách', 'shipping_phone' => '0901234567', 'shipping_address' => 'Hà Nội',
        ])->assertCreated()->json('order.id');
        $order = Order::findOrFail($id);
        $order->created_at = now()->subDays(2);
        $order->save();
        $this->artisan('orders:expire-unpaid')->assertSuccessful();
        $this->artisan('orders:expire-unpaid')->assertSuccessful();
        $this->artisan('orders:retry-confirmations')->assertSuccessful();
        $this->assertSame(Order::STATUS_CANCELLED, $order->fresh()->status);
        $this->assertSame(2, $product->fresh()->stock);
    }

    public function test_email_marker_rename_preserves_existing_timestamps(): void
    {
        $user = User::factory()->create();
        $order = Order::create([
            'user_id' => $user->id, 'order_code' => 'ORD-MARKER', 'status' => Order::STATUS_PAID,
            'total_amount' => 1000, 'shipping_name' => 'Khách', 'shipping_phone' => '0901234567',
            'shipping_address' => 'Hà Nội',
        ]);
        $migration = require database_path('migrations/2027_01_02_000000_rename_order_confirmation_sent_at.php');
        $migration->down();
        DB::table('orders')->where('id', $order->id)
            ->update(['confirmation_sent_at' => '2026-12-30 12:00:00']);
        $migration->up();
        $this->assertSame('2026-12-30 12:00:00', $order->fresh()->email_sent_at->format('Y-m-d H:i:s'));
    }
}
