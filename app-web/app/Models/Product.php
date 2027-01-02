<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'category',
        'price',
        'stock',
        'category_id',
        'discount_price',
        'thumbnail_url',
        'specs',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'specs' => 'array',
            'is_active' => 'boolean',
            'stock' => 'integer',
        ];
    }

    public function categoryRecord(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function sellingPrice(): int
    {
        return $this->discount_price !== null && $this->discount_price > 0 && $this->discount_price < $this->price
            ? $this->discount_price : $this->price;
    }
}
