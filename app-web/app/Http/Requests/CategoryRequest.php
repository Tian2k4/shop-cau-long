<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $category = $this->route('category');
        $categoryId = $category instanceof Category ? $category->id : $category;
        $nameRule = $this->isMethod('PATCH') ? 'sometimes' : 'required';
        $slugRule = $this->isMethod('PATCH') ? 'sometimes' : 'required';

        return [
            'name' => [$nameRule, 'string', 'max:255'],
            'slug' => [
                $slugRule,
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('categories', 'slug')->ignore($categoryId),
            ],
            'supports_stringing' => ['sometimes', 'boolean'],
        ];
    }
}
