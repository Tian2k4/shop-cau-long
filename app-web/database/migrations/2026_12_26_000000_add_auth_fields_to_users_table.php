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
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username')->nullable()->unique();
            $table->string('role')->default('user')->index();
            $table->string('provider')->nullable();
            $table->string('provider_id')->nullable();
            $table->string('avatar', 2048)->nullable();
            $table->unique(['provider', 'provider_id']);
        });

        DB::table('users')->select(['id', 'email'])->orderBy('id')->each(function (object $user): void {
            $base = Str::slug(Str::before($user->email, '@')) ?: 'user';
            $username = $base;
            $suffix = 1;

            while (DB::table('users')->where('username', $username)->exists()) {
                $username = $base.'-'.$suffix++;
            }

            DB::table('users')->where('id', $user->id)->update(['username' => $username]);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('username')->nullable(false)->change();
            $table->string('password')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['provider', 'provider_id']);
            $table->dropIndex(['role']);
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'role', 'provider', 'provider_id', 'avatar']);
            $table->string('password')->nullable(false)->change();
        });
    }
};
