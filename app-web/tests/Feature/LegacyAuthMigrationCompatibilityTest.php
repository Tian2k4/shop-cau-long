<?php

namespace Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class LegacyAuthMigrationCompatibilityTest extends TestCase
{
    public function test_upgrade_preserves_legacy_admin_role_and_recreates_sanctum_table(): void
    {
        $connection = 'task03_legacy_upgrade_test';
        $originalConnection = DB::getDefaultConnection();
        config([
            "database.connections.{$connection}" => [
                'driver' => 'sqlite',
                'database' => ':memory:',
                'prefix' => '',
                'foreign_key_constraints' => true,
            ],
        ]);
        DB::purge($connection);
        DB::setDefaultConnection($connection);

        try {
            Schema::create('users', function (Blueprint $table): void {
                $table->id();
                $table->string('name');
                $table->string('email')->unique();
                $table->timestamp('email_verified_at')->nullable();
                $table->string('password');
                $table->rememberToken();
                $table->timestamps();
                $table->string('role')->default('user');
            });
            Schema::create('personal_access_tokens', function (Blueprint $table): void {
                $table->id();
                $table->morphs('tokenable');
                $table->text('name');
                $table->string('token', 64)->unique();
                $table->text('abilities')->nullable();
                $table->timestamp('last_used_at')->nullable();
                $table->timestamp('expires_at')->nullable();
                $table->timestamps();
            });
            DB::table('users')->insert([
                'name' => 'Admin',
                'email' => 'admin@example.test',
                'password' => 'hashed',
                'role' => 'admin',
            ]);
            DB::table('personal_access_tokens')->insert([
                'tokenable_type' => 'App\\Models\\User',
                'tokenable_id' => 1,
                'name' => 'legacy-test',
                'token' => str_repeat('a', 64),
                'abilities' => '["*"]',
            ]);

            $prepareLegacySchema = require database_path('migrations/2026_12_25_235959_prepare_legacy_product_admin_auth.php');
            $prepareLegacySchema->up();

            $addAuthFields = require database_path('migrations/2026_12_26_000000_add_auth_fields_to_users_table.php');
            $addAuthFields->up();

            $createTokens = require database_path('migrations/2026_12_26_031600_create_personal_access_tokens_table.php');
            $createTokens->up();

            $restoreRoles = require database_path('migrations/2026_12_27_000000_restore_legacy_product_admin_roles.php');
            $restoreRoles->up();

            $this->assertSame('admin', DB::table('users')->value('role'));
            $this->assertSame('admin', DB::table('users')->value('legacy_task03_role'));
            $this->assertSame(0, DB::table('personal_access_tokens')->count());
        } finally {
            DB::setDefaultConnection($originalConnection);
            DB::purge($connection);
            config()->offsetUnset("database.connections.{$connection}");
        }
    }
}
