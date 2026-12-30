<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (
            ! Schema::hasTable('users')
            || ! Schema::hasColumn('users', 'role')
            || Schema::hasColumn('users', 'username')
        ) {
            return;
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->renameColumn('role', 'legacy_task03_role');
        });

        Schema::dropIfExists('personal_access_tokens');
    }

    public function down(): void
    {
        if (
            Schema::hasTable('users')
            && Schema::hasColumn('users', 'legacy_task03_role')
            && ! Schema::hasColumn('users', 'role')
        ) {
            Schema::table('users', function (Blueprint $table): void {
                $table->renameColumn('legacy_task03_role', 'role');
            });
        }
    }
};
