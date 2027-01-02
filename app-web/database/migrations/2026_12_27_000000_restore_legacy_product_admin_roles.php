<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (
            Schema::hasTable('users')
            && Schema::hasColumn('users', 'legacy_task03_role')
            && Schema::hasColumn('users', 'role')
        ) {
            DB::table('users')->update([
                'role' => DB::raw('legacy_task03_role'),
            ]);
        }
    }

    public function down(): void {}
};
