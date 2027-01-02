<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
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
        if (! User::query()->where('email', 'test@example.com')->exists()) {
            User::factory()->create([
                'name' => 'Test User',
                'email' => 'test@example.com',
                'role' => 'user',
            ]);
        }

        $demoPassword = config('auth.demo_password');

        if (! app()->environment('production') && is_string($demoPassword) && $demoPassword !== '') {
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

        $categoryData = [
            ['name' => 'Vợt cầu lông', 'slug' => 'vot-cau-long', 'supports_stringing' => true],
            ['name' => 'Giày cầu lông', 'slug' => 'giay-cau-long', 'supports_stringing' => false],
            ['name' => 'Ống cầu lông', 'slug' => 'ong-cau-long', 'supports_stringing' => false],
            ['name' => 'Cước đan vợt', 'slug' => 'cuoc-dan-vot', 'supports_stringing' => true],
            ['name' => 'Phụ kiện', 'slug' => 'phu-kien', 'supports_stringing' => false],
        ];

        $categories = collect();
        foreach ($categoryData as $data) {
            $categories[$data['slug']] = Category::updateOrCreate(
                ['slug' => $data['slug']],
                $data,
            );
        }

        $products = [
            ['Aero 88', 'aero-88', 'vot-cau-long', 2290000, 1890000, 12, ['weight' => '4U', 'balance' => 'Hơi nặng đầu', 'stiffness' => 'Trung bình', 'max_string_tension' => '30 lbs']],
            ['Drive 70', 'drive-70', 'vot-cau-long', 2650000, null, 5, ['weight' => '3U', 'balance' => 'Nặng đầu', 'stiffness' => 'Cứng', 'max_string_tension' => '32 lbs']],
            ['Blade Lite', 'blade-lite', 'vot-cau-long', 1390000, null, 0, ['weight' => '5U', 'balance' => 'Nhẹ đầu', 'stiffness' => 'Mềm', 'max_string_tension' => '27 lbs']],
            ['Thunder Speed', 'thunder-speed', 'vot-cau-long', 2390000, 2150000, 9, ['weight' => '4U', 'balance' => 'Cân bằng', 'stiffness' => 'Trung bình', 'max_string_tension' => '30 lbs']],
            ['Master 100', 'master-100', 'vot-cau-long', 3200000, null, 4, ['weight' => '3U', 'balance' => 'Cân bằng', 'stiffness' => 'Cứng', 'max_string_tension' => '33 lbs']],
            ['Power Smash', 'power-smash', 'vot-cau-long', 1750000, null, 16, ['weight' => '4U', 'balance' => 'Nặng đầu', 'stiffness' => 'Cứng', 'max_string_tension' => '31 lbs']],
            ['Control 66', 'control-66', 'vot-cau-long', 1200000, 980000, 20, ['weight' => '5U', 'balance' => 'Nhẹ đầu', 'stiffness' => 'Mềm', 'max_string_tension' => '26 lbs']],
            ['Elite Pro', 'elite-pro', 'vot-cau-long', 2890000, null, 7, ['weight' => '3U', 'balance' => 'Nặng đầu', 'stiffness' => 'Cứng', 'max_string_tension' => '32 lbs']],
            ['Court Pro', 'court-pro', 'giay-cau-long', 1450000, null, 8, ['upper' => 'Mesh', 'sole' => 'Cao su', 'fit' => 'Thường']],
            ['Flex Court', 'flex-court', 'giay-cau-long', 1190000, null, 7, ['upper' => 'Tổng hợp', 'sole' => 'Cao su', 'fit' => 'Ôm chân']],
            ['Speed Court', 'speed-court', 'giay-cau-long', 1890000, 1680000, 11, ['upper' => 'Mesh', 'sole' => 'Cao su', 'fit' => 'Thường']],
            ['Attack Indoor', 'attack-indoor', 'giay-cau-long', 1990000, null, 6, ['upper' => 'Da tổng hợp', 'sole' => 'Cao su', 'fit' => 'Rộng']],
            ['Feather 12', 'feather-12', 'ong-cau-long', 390000, 329000, 24, ['quantity' => '12 quả', 'material' => 'Lông vũ', 'level' => 'Tập luyện']],
            ['Tournament Gold', 'tournament-gold', 'ong-cau-long', 480000, null, 18, ['quantity' => '12 quả', 'material' => 'Lông vũ', 'level' => 'Thi đấu']],
            ['Training White', 'training-white', 'ong-cau-long', 220000, null, 30, ['quantity' => '12 quả', 'material' => 'Nhựa', 'level' => 'Tập luyện']],
            ['Championship 76', 'championship-76', 'ong-cau-long', 580000, 520000, 10, ['quantity' => '12 quả', 'material' => 'Lông vũ', 'level' => 'Thi đấu']],
            ['Cước BG65', 'cuoc-bg65', 'cuoc-dan-vot', 150000, null, 32, ['diameter' => '0.70 mm', 'gauge' => 'High durability']],
            ['Cước Control 66', 'cuoc-control-66', 'cuoc-dan-vot', 180000, null, 28, ['diameter' => '0.66 mm', 'gauge' => 'Control']],
            ['Cước Aero 68', 'cuoc-aero-68', 'cuoc-dan-vot', 240000, 210000, 20, ['diameter' => '0.68 mm', 'gauge' => 'Power']],
            ['Cước Premium 62', 'cuoc-premium-62', 'cuoc-dan-vot', 260000, null, 14, ['diameter' => '0.62 mm', 'gauge' => 'Thin']],
            ['Túi vợt Sportline', 'tui-vot-sportline', 'phu-kien', 790000, 690000, 14, ['capacity' => '2 ngăn', 'size' => 'Tùy chỉnh']],
            ['Băng quấn cán', 'bang-quan-can', 'phu-kien', 45000, null, 40, ['length' => '10 m', 'material' => 'PU']],
            ['Quấn cán Pro', 'quan-can-pro', 'phu-kien', 65000, null, 35, ['length' => '12 m', 'material' => 'PU']],
            ['Bình nước Smash', 'binh-nuoc-smash', 'phu-kien', 120000, null, 22, ['capacity' => '750 ml', 'material' => 'Nhựa BPA free']],
        ];

        foreach ($products as [$name, $slug, $categorySlug, $price, $discountPrice, $stock, $specs]) {
            Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $categories[$categorySlug]->id,
                    'name' => $name,
                    'price' => $price,
                    'discount_price' => $discountPrice,
                    'stock' => $stock,
                    'thumbnail_url' => null,
                    'specs' => $specs,
                    'is_active' => true,
                ],
            );
        }
    }
}
