<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('products', 'category_id')) {
            return;
        }

        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->constrained()->restrictOnDelete();
            $table->unsignedBigInteger('discount_price')->nullable();
            $table->string('thumbnail_url')->nullable();
            $table->jsonb('specs')->nullable();
            $table->boolean('is_active')->default(true);
            $table->index(['category_id', 'is_active']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE INDEX products_specs_gin_idx ON products USING GIN (specs)');
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('DROP INDEX IF EXISTS products_specs_gin_idx');
        }

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['category_id', 'is_active']);
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn(['discount_price', 'thumbnail_url', 'specs', 'is_active']);
        });
    }
};
