<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Product::query()->with(['seller', 'brand', 'category', 'variants', 'images'])->orderByDesc('product_id')->get()
        );
    }

    public function show(int $product): JsonResponse
    {
        return response()->json(
            Product::query()->with(['seller', 'brand', 'category', 'variants', 'images', 'reviews'])->findOrFail($product)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'seller_id' => ['required', 'integer', 'exists:sellers,seller_id'],
            'brand_id' => ['required', 'integer', 'exists:brands,brand_id'],
            'category_id' => ['required', 'integer', 'exists:categories,category_id'],
            'product_name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:products,slug'],
            'description' => ['required', 'string'],
            'base_price' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'max:50'],
            'image_urls' => ['sometimes', 'array'],
            'image_urls.*' => ['string', 'url', 'max:2048'],
        ]);

        $product = Product::create([
            'seller_id' => $data['seller_id'],
            'brand_id' => $data['brand_id'],
            'category_id' => $data['category_id'],
            'product_name' => $data['product_name'],
            'slug' => $data['slug'] ?? Str::slug($data['product_name']),
            'description' => $data['description'],
            'base_price' => $data['base_price'],
            'status' => $data['status'],
        ]);

        if (array_key_exists('image_urls', $data)) {
            $this->syncProductImages($product->product_id, $data['image_urls']);
        }

        return response()->json($product, 201);
    }

    public function update(Request $request, int $product): JsonResponse
    {
        $record = Product::query()->findOrFail($product);

        $data = $request->validate([
            'seller_id' => ['required', 'integer', 'exists:sellers,seller_id'],
            'brand_id' => ['required', 'integer', 'exists:brands,brand_id'],
            'category_id' => ['required', 'integer', 'exists:categories,category_id'],
            'product_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('products', 'slug')->ignore($record->product_id, 'product_id'),
            ],
            'description' => ['required', 'string'],
            'base_price' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'max:50'],
            'image_urls' => ['sometimes', 'array'],
            'image_urls.*' => ['string', 'url', 'max:2048'],
        ]);

        $record->update([
            'seller_id' => $data['seller_id'],
            'brand_id' => $data['brand_id'],
            'category_id' => $data['category_id'],
            'product_name' => $data['product_name'],
            'slug' => $data['slug'] ?? Str::slug($data['product_name']),
            'description' => $data['description'],
            'base_price' => $data['base_price'],
            'status' => $data['status'],
        ]);

        if (array_key_exists('image_urls', $data)) {
            $this->syncProductImages($record->product_id, $data['image_urls']);
        }

        return response()->json($record);
    }

    public function destroy(int $product): JsonResponse
    {
        Product::query()->findOrFail($product)->delete();

        return response()->json(null, 204);
    }

    /**
     * @param array<int, string> $imageUrls
     */
    private function syncProductImages(int $productId, array $imageUrls): void
    {
        $urls = array_values(array_filter(array_map('trim', $imageUrls)));

        DB::table('product_images')
            ->where('product_id', $productId)
            ->delete();

        foreach ($urls as $index => $url) {
            DB::table('product_images')->insert([
                'product_id' => $productId,
                'image_url' => $url,
                'display_order' => $index,
            ]);
        }
    }
}