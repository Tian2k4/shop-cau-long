<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'price',
        'discount_price',
        'stock',
        'thumbnail_url',
        'specs',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'stock' => 'integer',
            'specs' => 'array',
            'is_active' => 'boolean',
        ];
    }

    protected function salePrice(): Attribute
    {
        return Attribute::get(fn (): int => $this->discount_price ?? $this->price);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
