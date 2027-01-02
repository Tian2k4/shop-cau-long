<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->boolean('supports_stringing')->default(false);
            $table->timestamps();
        });
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->constrained()->restrictOnDelete();
            $table->unsignedBigInteger('discount_price')->nullable();
            $table->string('thumbnail_url', 2048)->nullable();
            $table->json('specs')->nullable();
            $table->boolean('is_active')->default(true);
        });
        foreach (DB::table('products')->whereNotNull('category')->distinct()->pluck('category') as $name) {
            if (trim($name) === '') {
                continue;
            }
            $base = Str::slug($name) ?: 'category';
            $slug = $base;
            $suffix = 1;
            while (DB::table('categories')->where('slug', $slug)->exists()) {
                $slug = $base.'-'.$suffix++;
            }
            $id = DB::table('categories')->insertGetId([
                'name' => $name, 'slug' => $slug, 'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('products')->where('category', $name)->update(['category_id' => $id]);
        }
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('stock_reserved')->default(false);
            $table->timestamp('confirmation_sent_at')->nullable();
            $table->timestamp('confirmation_pending_at')->nullable();
        });
        Schema::table('payments', function (Blueprint $table) {
            $table->text('checkout_url')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payments', fn (Blueprint $table) => $table->dropColumn('checkout_url'));
        Schema::table('orders', fn (Blueprint $table) => $table->dropColumn(['stock_reserved', 'confirmation_sent_at', 'confirmation_pending_at']));
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['category_id']);
            $table->dropColumn(['category_id', 'discount_price', 'thumbnail_url', 'specs', 'is_active']);
        });
        Schema::dropIfExists('categories');
    }
};
