<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductRequest;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->with('category')->where('is_active', true);

        if ($search = trim((string) $request->query('q'))) {
            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($category = $request->query('category')) {
            $query->whereHas('category', function ($builder) use ($category) {
                $builder->where('slug', $category);
                if (ctype_digit((string) $category)) {
                    $builder->orWhere('id', (int) $category);
                }
            });
        }

        if ($request->filled('min_price')) {
            $query->whereRaw('COALESCE(discount_price, price) >= ?', [(int) $request->query('min_price')]);
        }

        if ($request->filled('max_price')) {
            $query->whereRaw('COALESCE(discount_price, price) <= ?', [(int) $request->query('max_price')]);
        }

        if ($request->boolean('in_stock')) {
            $query->where('stock', '>', 0);
        }

        foreach ([
            'weight' => 'weight',
            'balance' => 'balance',
            'stiffness' => 'stiffness',
            'max_string_tension' => 'max_string_tension',
        ] as $queryKey => $specKey) {
            if ($value = $request->query($queryKey)) {
                $query->where("specs->{$specKey}", $value);
            }
        }

        $sort = $request->query('sort', 'featured');
        if ($sort === 'low') {
            $query->orderByRaw('COALESCE(discount_price, price) asc');
        } elseif ($sort === 'high') {
            $query->orderByRaw('COALESCE(discount_price, price) desc');
        } else {
            $query->latest('id');
        }

        $perPage = max(1, min(100, $request->integer('per_page', 12)));

        return response()->json($query->paginate($perPage));
    }

    public function show(string $idOrSlug): JsonResponse
    {
        $product = Product::query()
            ->with('category')
            ->where('is_active', true)
            ->where(function ($query) use ($idOrSlug) {
                $query->where('slug', $idOrSlug);
                if (ctype_digit($idOrSlug)) {
                    $query->orWhere('id', (int) $idOrSlug);
                }
            })
            ->first();

        if (! $product) {
            return response()->json([
                'message' => 'Không tìm thấy sản phẩm.',
            ], 404);
        }

        return response()->json(['data' => $product]);
    }

    public function store(ProductRequest $request): JsonResponse
    {
        $product = Product::create($request->validated());
        $product->load('category');

        return response()->json([
            'message' => 'Tạo sản phẩm thành công.',
            'data' => $product,
        ], 201);
    }

    public function update(ProductRequest $request, Product $product): JsonResponse
    {
        $product->update($request->validated());
        $product->load('category');

        return response()->json([
            'message' => 'Cập nhật sản phẩm thành công.',
            'data' => $product,
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Xóa sản phẩm thành công.',
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = Product::query()->with('category');

        if ($search = trim((string) $request->query('q'))) {
            $query->where('name', 'like', "%{$search}%");
        }

        $perPage = max(1, min(100, $request->integer('per_page', 20)));

        return response()->json($query->latest('id')->paginate($perPage));
    }
}
