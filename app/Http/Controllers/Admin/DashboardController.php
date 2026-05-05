<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Seller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Dashboard', [
            'role' => 'admin',
            'brands' => Brand::query()
                ->orderBy('brand_name')
                ->get(['brand_id', 'brand_name'])
                ->map(fn (Brand $brand): array => [
                    'id' => (int) $brand->brand_id,
                    'name' => $brand->brand_name,
                ]),
            'categories' => Category::query()
                ->orderBy('category_name')
                ->get(['category_id', 'category_name'])
                ->map(fn (Category $category): array => [
                    'id' => (int) $category->category_id,
                    'name' => $category->category_name,
                ]),
            'sellers' => Seller::query()
                ->orderBy('shop_name')
                ->get(['seller_id', 'shop_name'])
                ->map(fn (Seller $seller): array => [
                    'id' => (int) $seller->seller_id,
                    'shopName' => $seller->shop_name,
                ]),
            'recentProducts' => Product::query()
                ->with(['brand:brand_id,brand_name', 'category:category_id,category_name', 'seller:seller_id,shop_name'])
                ->orderByDesc('product_id')
                ->limit(8)
                ->get()
                ->map(fn (Product $product): array => [
                    'id' => (int) $product->product_id,
                    'name' => $product->product_name,
                    'status' => $product->status,
                    'basePrice' => (float) $product->base_price,
                    'brandName' => $product->brand?->brand_name ?? '-',
                    'categoryName' => $product->category?->category_name ?? '-',
                    'sellerName' => $product->seller?->shop_name ?? '-',
                ]),
            'stats' => [
                'productCount' => Product::query()->count(),
                'brandCount' => Brand::query()->count(),
                'categoryCount' => Category::query()->count(),
                'sellerCount' => Seller::query()->count(),
            ],
        ]);
    }

    public function storeBrand(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:255'],
        ]);

        Brand::query()->create([
            'brand_name' => $data['brand_name'],
            'slug' => $this->uniqueSlug('brands', $data['brand_name']),
        ]);

        return to_route('admin.dashboard');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:255'],
        ]);

        Category::query()->create([
            'category_name' => $data['category_name'],
            'slug' => $this->uniqueSlug('categories', $data['category_name']),
        ]);

        return to_route('admin.dashboard');
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'seller_id' => ['required', 'integer', 'exists:sellers,seller_id'],
            'brand_id' => ['required', 'integer', 'exists:brands,brand_id'],
            'category_id' => ['required', 'integer', 'exists:categories,category_id'],
            'product_name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'base_price' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'max:50'],
            'variant_ram' => ['nullable', 'string', 'max:50'],
            'variant_storage' => ['nullable', 'string', 'max:50'],
            'variant_color' => ['nullable', 'string', 'max:50'],
            'variant_price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'image_urls' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($data): void {
            $product = Product::query()->create([
                'seller_id' => (int) $data['seller_id'],
                'brand_id' => (int) $data['brand_id'],
                'category_id' => (int) $data['category_id'],
                'product_name' => $data['product_name'],
                'slug' => $this->uniqueSlug('products', $data['product_name']),
                'description' => $data['description'],
                'base_price' => $data['base_price'],
                'status' => $data['status'],
            ]);

            ProductVariant::query()->create([
                'product_id' => $product->product_id,
                'ram' => $this->nullableText($data['variant_ram'] ?? null),
                'storage' => $this->nullableText($data['variant_storage'] ?? null),
                'color' => $this->nullableText($data['variant_color'] ?? null),
                'price' => $data['variant_price'],
                'stock_quantity' => (int) $data['stock_quantity'],
            ]);

            foreach ($this->parseImageUrls($data['image_urls'] ?? null) as $index => $imageUrl) {
                ProductImage::query()->create([
                    'product_id' => $product->product_id,
                    'image_url' => $imageUrl,
                    'display_order' => $index,
                ]);
            }
        });

        return to_route('admin.dashboard');
    }

    private function uniqueSlug(string $table, string $value): string
    {
        $base = Str::slug($value);
        $slug = $base;
        $counter = 1;

        while (\DB::table($table)->where('slug', $slug)->exists()) {
            $slug = sprintf('%s-%d', $base, $counter);
            $counter++;
        }

        return $slug;
    }

    private function nullableText(?string $value): ?string
    {
        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @return array<int, string>
     */
    private function parseImageUrls(?string $imageUrls): array
    {
        $raw = trim((string) $imageUrls);

        if ($raw === '') {
            return [];
        }

        $urls = preg_split('/[\r\n,]+/', $raw) ?: [];

        return array_values(array_filter(array_map(
            static fn (string $url): string => trim($url),
            $urls
        )));
    }
}
