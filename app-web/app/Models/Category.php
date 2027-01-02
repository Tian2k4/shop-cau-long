<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['name', 'slug', 'supports_stringing'];

    protected function casts(): array
    {
        return ['supports_stringing' => 'boolean'];
    }
}
