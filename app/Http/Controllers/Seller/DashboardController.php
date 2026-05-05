<?php

namespace App\Http\Controllers\Seller;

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
    public function index(Request $request): Response
    {
        $seller = $this->sellerFromRequest($request);

        $products = Product::query()
            ->with([
                'brand:brand_id,brand_name',
                'category:category_id,category_name',
                'variants:variant_id,product_id,ram,storage,color,price,stock_quantity',
                'images:image_id,product_id,image_url,display_order',
            ])
            ->where('seller_id', $seller->seller_id)
            ->orderByDesc('product_id')
            ->get()
            ->map(function (Product $product): array {
                $primaryVariant = $product->variants->first();

                return [
                    'id' => (int) $product->product_id,
                    'brandId' => (int) $product->brand_id,
                    'categoryId' => (int) $product->category_id,
                    'name' => $product->product_name,
                    'description' => $product->description,
                    'status' => $product->status,
                    'basePrice' => (float) $product->base_price,
                    'brandName' => $product->brand?->brand_name ?? '-',
                    'categoryName' => $product->category?->category_name ?? '-',
                    'variantRam' => $primaryVariant?->ram,
                    'variantStorage' => $primaryVariant?->storage,
                    'variantColor' => $primaryVariant?->color,
                    'variantPrice' => $primaryVariant ? (float) $primaryVariant->price : (float) $product->base_price,
                    'stockQuantity' => $primaryVariant ? (int) $primaryVariant->stock_quantity : 0,
                    'imageUrls' => $product->images
                        ->sortBy('display_order')
                        ->pluck('image_url')
                        ->values()
                        ->all(),
                ];
            });

        return Inertia::render('seller/Dashboard', [
            'role' => 'seller',
            'shop' => [
                'name' => $seller->shop_name,
                'rating' => (float) $seller->rating,
            ],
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
            'products' => $products,
            'stats' => [
                'productCount' => $products->count(),
                'activeCount' => $products->where('status', 'active')->count(),
            ],
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $seller = $this->sellerFromRequest($request);

        $data = $request->validate([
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

        DB::transaction(function () use ($seller, $data): void {
            $product = Product::query()->create([
                'seller_id' => $seller->seller_id,
                'brand_id' => (int) $data['brand_id'],
                'category_id' => (int) $data['category_id'],
                'product_name' => $data['product_name'],
                'slug' => $this->uniqueSlug($data['product_name']),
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

        return to_route('seller.dashboard');
    }

    public function updateProduct(Request $request, int $product): RedirectResponse
    {
        $seller = $this->sellerFromRequest($request);

        $record = Product::query()
            ->where('product_id', $product)
            ->where('seller_id', $seller->seller_id)
            ->firstOrFail();

        $data = $request->validate([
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

        DB::transaction(function () use ($record, $data): void {
            $record->update([
                'brand_id' => (int) $data['brand_id'],
                'category_id' => (int) $data['category_id'],
                'product_name' => $data['product_name'],
                'slug' => $record->product_name === $data['product_name']
                    ? $record->slug
                    : $this->uniqueSlugExcept($data['product_name'], (int) $record->product_id),
                'description' => $data['description'],
                'base_price' => $data['base_price'],
                'status' => $data['status'],
            ]);

            $variant = ProductVariant::query()->where('product_id', $record->product_id)->first();

            $variantPayload = [
                'product_id' => $record->product_id,
                'ram' => $this->nullableText($data['variant_ram'] ?? null),
                'storage' => $this->nullableText($data['variant_storage'] ?? null),
                'color' => $this->nullableText($data['variant_color'] ?? null),
                'price' => $data['variant_price'],
                'stock_quantity' => (int) $data['stock_quantity'],
            ];

            if ($variant instanceof ProductVariant) {
                $variant->update($variantPayload);
            } else {
                ProductVariant::query()->create($variantPayload);
            }

            ProductImage::query()->where('product_id', $record->product_id)->delete();

            foreach ($this->parseImageUrls($data['image_urls'] ?? null) as $index => $imageUrl) {
                ProductImage::query()->create([
                    'product_id' => $record->product_id,
                    'image_url' => $imageUrl,
                    'display_order' => $index,
                ]);
            }
        });

        return to_route('seller.dashboard');
    }

    public function destroyProduct(Request $request, int $product): RedirectResponse
    {
        $seller = $this->sellerFromRequest($request);

        $record = Product::query()
            ->where('product_id', $product)
            ->where('seller_id', $seller->seller_id)
            ->firstOrFail();

        $record->delete();

        return to_route('seller.dashboard');
    }

    private function uniqueSlug(string $value): string
    {
        $base = Str::slug($value);
        $slug = $base;
        $counter = 1;

        while (\DB::table('products')->where('slug', $slug)->exists()) {
            $slug = sprintf('%s-%d', $base, $counter);
            $counter++;
        }

        return $slug;
    }

    private function uniqueSlugExcept(string $value, int $productId): string
    {
        $base = Str::slug($value);
        $slug = $base;
        $counter = 1;

        while (
            \DB::table('products')
                ->where('slug', $slug)
                ->where('product_id', '!=', $productId)
                ->exists()
        ) {
            $slug = sprintf('%s-%d', $base, $counter);
            $counter++;
        }

        return $slug;
    }

    private function sellerFromRequest(Request $request): Seller
    {
        $user = $request->user();

        return Seller::query()->where('user_id', $user?->id)->firstOrFail();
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
