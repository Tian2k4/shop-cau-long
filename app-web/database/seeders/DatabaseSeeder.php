<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $demoPassword = config('auth.demo_password');

        if (app()->environment('production') || ! is_string($demoPassword) || $demoPassword === '') {
            return;
        }

        User::updateOrCreate(['username' => 'demo-admin'], [
            'name' => 'Demo Admin',
            'email' => 'demo-admin@example.test',
            'password' => Hash::make($demoPassword),
            'role' => 'admin',
        ]);

        User::updateOrCreate(['username' => 'demo-user'], [
            'name' => 'Demo User',
            'email' => 'demo-user@example.test',
            'password' => Hash::make($demoPassword),
            'role' => 'user',
        ]);
    }
}
