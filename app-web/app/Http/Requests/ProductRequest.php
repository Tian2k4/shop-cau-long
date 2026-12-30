<?php

namespace App\Http\Requests;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $product = $this->route('product');
        $productId = $product instanceof Product ? $product->id : $product;
        $partial = $this->isMethod('PATCH');
        $categoryRule = $partial ? 'sometimes' : 'required';
        $nameRule = $partial ? 'sometimes' : 'required';
        $slugRule = $partial ? 'sometimes' : 'required';
        $priceRule = $partial ? 'sometimes' : 'required';
        $stockRule = $partial ? 'sometimes' : 'required';

        return [
            'category_id' => [$categoryRule, 'integer', 'exists:categories,id'],
            'name' => [$nameRule, 'string', 'max:255'],
            'slug' => [
                $slugRule,
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('products', 'slug')->ignore($productId),
            ],
            'price' => [$priceRule, 'integer', 'min:0'],
            'discount_price' => [
                'nullable',
                'integer',
                'min:0',
                function (string $attribute, mixed $value, \Closure $fail) use ($product, $partial): void {
                    $price = $this->input('price');
                    if ($price === null && $partial && $product instanceof Product) {
                        $price = $product->price;
                    }

                    if ($value !== null && is_numeric($price) && (int) $value > (int) $price) {
                        $fail(__('validation.lte.numeric', [
                            'attribute' => $this->attributes()[$attribute] ?? $attribute,
                            'value' => $price,
                        ]));
                    }
                },
            ],
            'stock' => [$stockRule, 'integer', 'min:0'],
            'thumbnail_url' => ['nullable', 'string', 'max:2048', 'url:http,https'],
            'specs' => ['nullable', 'array'],
            'specs.*' => ['nullable', 'string', 'max:255'],
            'specs.weight' => ['nullable', 'string', 'max:20'],
            'specs.balance' => ['nullable', 'string', 'max:50'],
            'specs.stiffness' => ['nullable', 'string', 'max:50'],
            'specs.max_string_tension' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $product = $this->route('product');
        if (! $this->isMethod('PATCH') || ! $product instanceof Product) {
            return;
        }

        $validator->after(function (Validator $validator) use ($product): void {
            if ($validator->errors()->has('price') || $validator->errors()->has('discount_price')) {
                return;
            }

            $price = $this->input('price', $product->price);
            $discountPrice = $this->input('discount_price', $product->discount_price);
            if ($discountPrice !== null && is_numeric($price) && (int) $discountPrice > (int) $price) {
                $validator->errors()->add(
                    'discount_price',
                    __('validation.lte.numeric', [
                        'attribute' => $this->attributes()['discount_price'],
                        'value' => $price,
                    ]),
                );
            }
        });
    }

    public function attributes(): array
    {
        return [
            'category_id' => 'Danh mục',
            'name' => 'Tên sản phẩm',
            'slug' => 'Slug',
            'price' => 'Giá',
            'discount_price' => 'Giá khuyến mãi',
            'stock' => 'Tồn kho',
            'thumbnail_url' => 'Ảnh sản phẩm',
            'specs' => 'Thông số',
        ];
    }
}
