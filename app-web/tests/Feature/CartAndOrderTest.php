<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartAndOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_manage_cart_and_reject_exceeding_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'slug' => 'aero-88',
            'name' => 'Vợt cầu lông Aero 88',
            'category' => 'Vợt cầu lông',
            'price' => 1890000,
            'stock' => 2,
        ]);

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 1,
            ])
            ->assertCreated()
            ->assertJsonPath('total_amount', 1890000);

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 5,
            ])
            ->assertUnprocessable();

        $cartResponse = $this->actingAs($user)->getJson('/api/cart')->assertOk();
        $cartItemId = $cartResponse->json('items.0.id');

        $this->actingAs($user)
            ->patchJson("/api/cart/items/{$cartItemId}", ['quantity' => 2])
            ->assertOk()
            ->assertJsonPath('total_amount', 3780000);

        $this->actingAs($user)
            ->deleteJson("/api/cart/items/{$cartItemId}")
            ->assertOk()
            ->assertJsonPath('total_amount', 0);
    }

    public function test_user_can_create_order_from_cart_and_cannot_view_other_users_order(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $product = Product::create([
            'slug' => 'court-pro',
            'name' => 'Giày Court Pro',
            'category' => 'Giày cầu lông',
            'price' => 1450000,
            'stock' => 5,
        ]);

        $this->actingAs($user)
            ->postJson('/api/orders', [
                'shipping_name' => 'Võ Thị Mỹ Thuận',
                'shipping_phone' => '0901234567',
                'shipping_address' => '123 Lê Lợi, TP.HCM',
            ])
            ->assertUnprocessable();

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertCreated();

        $orderResponse = $this->actingAs($user)
            ->postJson('/api/orders', [
                'shipping_name' => 'Võ Thị Mỹ Thuận',
                'shipping_phone' => '0901234567',
                'shipping_address' => '123 Lê Lợi, TP.HCM',
                'total_amount' => 1000,
            ])
            ->assertCreated()
            ->assertJsonPath('order.status', Order::STATUS_PENDING)
            ->assertJsonPath('order.total_amount', 2900000)
            ->assertJsonPath('order.items.0.product_name', 'Giày Court Pro')
            ->assertJsonPath('order.items.0.unit_price', 1450000);

        $orderId = $orderResponse->json('order.id');

        $this->actingAs($user)->getJson('/api/cart')->assertOk()->assertJsonPath('total_amount', 0);
        $this->actingAs($user)->getJson('/api/orders')->assertOk()->assertJsonCount(1, 'orders');
        $this->actingAs($user)->getJson("/api/orders/{$orderId}")->assertOk();
        $this->actingAs($otherUser)->getJson("/api/orders/{$orderId}")->assertForbidden();
    }

    public function test_cart_and_order_use_discounted_product_price_and_category_name(): void
    {
        $user = User::factory()->create();
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'slug' => 'aero-88',
            'name' => 'Vợt cầu lông Aero 88',
            'price' => 2290000,
            'discount_price' => 1890000,
            'stock' => 4,
        ]);

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertCreated()
            ->assertJsonPath('total_amount', 3780000)
            ->assertJsonPath('items.0.category', 'Vợt cầu lông')
            ->assertJsonPath('items.0.unit_price', 1890000);

        $this->actingAs($user)
            ->postJson('/api/orders', [
                'shipping_name' => 'Nguyễn Thanh Tâm',
                'shipping_phone' => '0901234567',
                'shipping_address' => '123 Lê Lợi',
            ])
            ->assertCreated()
            ->assertJsonPath('order.total_amount', 3780000)
            ->assertJsonPath('order.items.0.unit_price', 1890000);
    }

    public function test_inactive_products_cannot_be_added_updated_or_ordered(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'slug' => 'inactive-racket',
            'name' => 'Vợt tạm ngừng bán',
            'category' => 'Vợt cầu lông',
            'price' => 1890000,
            'stock' => 4,
        ]);

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 1,
            ])
            ->assertCreated();

        $product->update(['is_active' => false]);

        $this->actingAs($user)
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 1,
            ])
            ->assertUnprocessable();

        $cartItemId = $this->actingAs($user)->getJson('/api/cart')->json('items.0.id');
        $this->actingAs($user)
            ->patchJson("/api/cart/items/{$cartItemId}", ['quantity' => 2])
            ->assertUnprocessable();

        $this->actingAs($user)
            ->postJson('/api/orders', [
                'shipping_name' => 'Nguyễn Thanh Tâm',
                'shipping_phone' => '0901234567',
                'shipping_address' => '123 Lê Lợi',
            ])
            ->assertUnprocessable();
    }
}
