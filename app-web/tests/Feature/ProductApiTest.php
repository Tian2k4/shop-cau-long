<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_product_api_supports_filter_and_detail(): void
    {
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);

        Product::create([
            'category_id' => $category->id,
            'name' => 'Aero 88',
            'slug' => 'aero-88',
            'price' => 1890000,
            'discount_price' => 1690000,
            'stock' => 12,
            'specs' => [
                'weight' => '4U',
                'balance' => 'Cân bằng',
                'stiffness' => 'Trung bình',
                'max_string_tension' => '30 lbs',
            ],
            'is_active' => true,
        ]);

        $this->getJson('/api/v1/products?q=Aero&weight=4U&max_string_tension=30%20lbs&in_stock=1')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Aero 88');

        $this->getJson("/api/v1/products?category={$category->id}&q=Aero")
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'aero-88');

        $this->getJson('/api/v1/products?q=not-a-real-product')
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonPath('data', []);

        $this->getJson('/api/v1/products/aero-88')
            ->assertOk()
            ->assertJsonPath('data.slug', 'aero-88')
            ->assertJsonPath('data.category.name', 'Vợt cầu lông');

        $this->getJson('/api/v1/products/not-found')
            ->assertNotFound();
    }

    public function test_public_category_api_lists_categories_and_product_counts(): void
    {
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);
        Product::create([
            'category_id' => $category->id,
            'name' => 'Aero 88',
            'slug' => 'aero-88',
            'price' => 1890000,
            'stock' => 12,
        ]);

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'vot-cau-long')
            ->assertJsonPath('data.0.products_count', 1);
    }

    public function test_public_product_filters_use_discounted_price_and_paginate(): void
    {
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);

        foreach ([
            ['Aero 88', 'aero-88', 1890000, 1690000, 12, true],
            ['Aero Pro', 'aero-pro', 1750000, null, 8, true],
            ['Sale Entry', 'sale-entry', 2500000, 800000, 7, true],
            ['Aero Hidden', 'aero-hidden', 1800000, null, 10, false],
        ] as [$name, $slug, $price, $discountPrice, $stock, $isActive]) {
            Product::create([
                'category_id' => $category->id,
                'name' => $name,
                'slug' => $slug,
                'price' => $price,
                'discount_price' => $discountPrice,
                'stock' => $stock,
                'specs' => ['weight' => '4U'],
                'is_active' => $isActive,
            ]);
        }

        $query = '/api/v1/products?category=vot-cau-long&min_price=1000000&max_price=2000000&weight=4U&in_stock=1&sort=low&per_page=1';

        $this->getJson($query.'&page=1')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('data.0.name', 'Aero 88');

        $this->getJson($query.'&page=2')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('data.0.name', 'Aero Pro');
    }

    public function test_admin_can_create_update_and_delete_product(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);

        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/products', [
            'category_id' => $category->id,
            'name' => 'Drive 70',
            'slug' => 'drive-70',
            'price' => 2650000,
            'discount_price' => null,
            'stock' => 5,
            'thumbnail_url' => 'https://example.com/drive-70.jpg',
            'specs' => [
                'weight' => '3U',
                'balance' => 'Nặng đầu',
            ],
            'is_active' => true,
        ])->assertCreated()->assertJsonPath('data.slug', 'drive-70');

        $product = Product::where('slug', 'drive-70')->firstOrFail();

        $this->patchJson("/api/v1/admin/products/{$product->id}", [
            'name' => 'Drive 70 Pro',
        ])->assertOk()->assertJsonPath('data.name', 'Drive 70 Pro');

        $this->deleteJson("/api/v1/admin/products/{$product->id}")
            ->assertOk();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_admin_can_preserve_category_specific_product_specs(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Giày cầu lông',
            'slug' => 'giay-cau-long',
            'supports_stringing' => false,
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Court Pro',
            'slug' => 'court-pro',
            'price' => 1450000,
            'stock' => 8,
            'specs' => ['upper' => 'Mesh', 'sole' => 'Cao su'],
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/admin/products/{$product->id}", [
            'specs' => [
                'upper' => 'Mesh',
                'sole' => 'Cao su',
                'weight' => '',
                'balance' => '',
                'stiffness' => '',
                'max_string_tension' => '',
            ],
        ])
            ->assertOk()
            ->assertJsonPath('data.specs.upper', 'Mesh')
            ->assertJsonPath('data.specs.sole', 'Cao su');
    }

    public function test_regular_user_is_blocked_from_admin_product_api(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $category = Category::create([
            'name' => 'Giày cầu lông',
            'slug' => 'giay-cau-long',
            'supports_stringing' => false,
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/v1/admin/products', [
            'category_id' => $category->id,
            'name' => 'Court Pro',
            'slug' => 'court-pro',
            'price' => 1450000,
            'stock' => 8,
        ])->assertForbidden();
    }

    public function test_unauthenticated_user_cannot_access_admin_product_api(): void
    {
        $this->getJson('/api/v1/admin/products')
            ->assertUnauthorized();
    }

    public function test_product_validation_rejects_negative_stock_and_price(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);

        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/products', [
            'category_id' => $category->id,
            'name' => 'Vợt lỗi',
            'slug' => 'vot-loi',
            'price' => -1,
            'stock' => -2,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['price', 'stock']);
    }

    public function test_product_validation_rejects_invalid_discount_and_image_url(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);

        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/products', [
            'category_id' => $category->id,
            'name' => 'Vợt lỗi',
            'slug' => 'vot-loi',
            'price' => 1000000,
            'discount_price' => 1200000,
            'stock' => 1,
            'thumbnail_url' => 'javascript:alert(1)',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['discount_price', 'thumbnail_url']);
    }

    public function test_partial_product_update_compares_discount_to_existing_price(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Aero 88',
            'slug' => 'aero-88',
            'price' => 1890000,
            'discount_price' => 1690000,
            'stock' => 12,
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/admin/products/{$product->id}", [
            'discount_price' => 1790000,
        ])
            ->assertOk()
            ->assertJsonPath('data.discount_price', 1790000);

        $this->patchJson("/api/v1/admin/products/{$product->id}", [
            'discount_price' => 2000000,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['discount_price']);
    }

    public function test_partial_price_update_cannot_leave_discount_above_new_price(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Aero 88',
            'slug' => 'aero-88',
            'price' => 2290000,
            'discount_price' => 1890000,
            'stock' => 12,
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/admin/products/{$product->id}", [
            'price' => 1500000,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['discount_price']);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'price' => 2290000,
            'discount_price' => 1890000,
        ]);
    }

    public function test_admin_can_manage_categories(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ])->assertCreated()->assertJsonPath('data.slug', 'vot-cau-long');

        $category = Category::where('slug', 'vot-cau-long')->firstOrFail();

        $this->patchJson("/api/v1/admin/categories/{$category->id}", [
            'name' => 'Vợt thi đấu',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ])->assertOk()->assertJsonPath('data.name', 'Vợt thi đấu');

        $this->deleteJson("/api/v1/admin/categories/{$category->id}")
            ->assertOk();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_category_cannot_be_deleted_while_products_exist(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create([
            'name' => 'Vợt cầu lông',
            'slug' => 'vot-cau-long',
            'supports_stringing' => true,
        ]);
        Product::create([
            'category_id' => $category->id,
            'name' => 'Aero 88',
            'slug' => 'aero-88',
            'price' => 1890000,
            'stock' => 5,
        ]);

        Sanctum::actingAs($admin);

        $this->deleteJson("/api/v1/admin/categories/{$category->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Không thể xóa danh mục đang có sản phẩm.');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_database_seeder_is_repeatable_and_has_valid_discount_prices(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('categories', 5);
        $this->assertDatabaseCount('products', 24);
        $this->assertSame(
            0,
            Product::query()
                ->whereNotNull('discount_price')
                ->whereColumn('discount_price', '>', 'price')
                ->count(),
        );

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/admin/products?per_page=100')
            ->assertOk()
            ->assertJsonPath('total', 24)
            ->assertJsonCount(24, 'data');
    }
}
