<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CatalogController extends Controller
{
    public function categories(): JsonResponse
    {
        return response()->json(['data' => Category::query()->orderBy('name')->get()]);
    }

    public function products(Request $request, bool $admin = false): JsonResponse
    {
        $query = Product::query()->with('categoryRecord')->orderBy('id');
        if (! $admin) {
            $query->where('is_active', true);
        }
        $limit = max(1, min(100, (int) $request->query('per_page', 50)));
        $page = $query->paginate($limit);
        $page->through(fn (Product $product) => $this->productData($product));

        return response()->json($page);
    }

    public function adminProducts(Request $request): JsonResponse
    {
        return $this->products($request, true);
    }

    public function saveProduct(Request $request, ?Product $product = null): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('products')->ignore($product?->id)],
            'price' => ['required', 'integer', 'min:1'],
            'discount_price' => ['nullable', 'integer', 'min:1', 'lt:price'],
            'stock' => ['required', 'integer', 'min:0'],
            'thumbnail_url' => ['nullable', 'url:http,https', 'max:2048'],
            'specs' => ['nullable', 'array:weight,balance,stiffness,max_string_tension'],
            'specs.*' => ['nullable', 'string', 'max:255'],
            'is_active' => ['required', 'boolean'],
        ]);
        $data['category'] = Category::findOrFail($data['category_id'])->name;
        // The legacy category name is retained for cart responses and existing data.
        $product ??= new Product;
        $product->category = $data['category'];
        unset($data['category']);
        $product->fill($data)->save();

        return response()->json([
            'message' => 'Đã lưu sản phẩm.',
            'data' => $this->productData($product->load('categoryRecord')),
        ], $request->isMethod('post') ? 201 : 200);
    }

    public function deleteProduct(Product $product): JsonResponse
    {
        // Preserve order and cart references.
        $product->update(['is_active' => false]);

        return response()->json(['message' => 'Đã ẩn sản phẩm.']);
    }

    public function saveCategory(Request $request, ?Category $category = null): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('categories')->ignore($category?->id)],
            'supports_stringing' => ['sometimes', 'boolean'],
        ]);
        $category ??= new Category;
        DB::transaction(function () use ($category, $data) {
            $category->fill($data)->save();
            Product::where('category_id', $category->id)->update(['category' => $category->name]);
        });

        return response()->json(['message' => 'Đã lưu danh mục.', 'data' => $category], $request->isMethod('post') ? 201 : 200);
    }

    public function deleteCategory(Category $category): JsonResponse
    {
        if (Product::where('category_id', $category->id)->exists()) {
            return response()->json(['message' => 'Danh mục đang được sản phẩm sử dụng.'], 409);
        }
        $category->delete();

        return response()->json(['message' => 'Đã xóa danh mục.']);
    }

    private function productData(Product $product): array
    {
        $data = $product->attributesToArray();
        $data['category'] = $product->categoryRecord;

        return $data;
    }
}
