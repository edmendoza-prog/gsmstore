<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Buyer;
use App\Models\Category;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\Seller;
use App\Models\Shipment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ManagementController extends Controller
{
    public function overview(): Response
    {
        return Inertia::render('admin/modules/Overview', [
            'stats' => [
                'products' => Product::query()->count(),
                'brands' => Brand::query()->count(),
                'categories' => Category::query()->count(),
                'variants' => ProductVariant::query()->count(),
                'totalStock' => (int) ProductVariant::query()->sum('stock_quantity'),
                'orders' => Order::query()->count(),
                'payments' => Payment::query()->count(),
                'shipments' => Shipment::query()->count(),
                'reviews' => Review::query()->count(),
            ],
            'recentOrders' => Order::query()
                ->with(['buyer:buyer_id,user_id', 'buyer.user:id,full_name'])
                ->orderByDesc('order_id')
                ->limit(6)
                ->get(['order_id', 'buyer_id', 'total_amount', 'order_status', 'created_at'])
                ->map(fn (Order $order): array => [
                    'id' => (int) $order->order_id,
                    'buyer' => $order->buyer?->user?->full_name ?? 'Unknown Buyer',
                    'status' => $order->order_status,
                    'total' => (float) $order->total_amount,
                    'createdAt' => optional($order->created_at)?->toDateTimeString(),
                ]),
            'recentProducts' => Product::query()
                ->with(['brand:brand_id,brand_name', 'category:category_id,category_name'])
                ->orderByDesc('product_id')
                ->limit(6)
                ->get(['product_id', 'brand_id', 'category_id', 'product_name', 'status', 'base_price'])
                ->map(fn (Product $product): array => [
                    'id' => (int) $product->product_id,
                    'name' => $product->product_name,
                    'brand' => $product->brand?->brand_name ?? '-',
                    'category' => $product->category?->category_name ?? '-',
                    'status' => $product->status,
                    'basePrice' => (float) $product->base_price,
                ]),
            'lowStockVariants' => ProductVariant::query()
                ->with('product:product_id,product_name')
                ->where('stock_quantity', '<=', 5)
                ->orderBy('stock_quantity')
                ->limit(8)
                ->get(['variant_id', 'product_id', 'ram', 'storage', 'color', 'stock_quantity'])
                ->map(fn (ProductVariant $variant): array => [
                    'id' => (int) $variant->variant_id,
                    'productName' => $variant->product?->product_name ?? '-',
                    'label' => $this->variantLabel($variant),
                    'stock' => (int) $variant->stock_quantity,
                ]),
        ]);
    }

    public function brands(): Response
    {
        return Inertia::render('admin/modules/Brands', [
            'brands' => Brand::query()
                ->orderBy('brand_name')
                ->get(['brand_id', 'brand_name', 'slug'])
                ->map(fn (Brand $brand): array => [
                    'id' => (int) $brand->brand_id,
                    'name' => $brand->brand_name,
                    'slug' => $brand->slug,
                ]),
        ]);
    }

    public function storeBrand(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:brands,slug'],
        ]);

        Brand::query()->create([
            'brand_name' => $data['brand_name'],
            'slug' => $data['slug'] ?? $this->uniqueSlug('brands', $data['brand_name']),
        ]);

        return to_route('admin.modules.brands.index');
    }

    public function updateBrand(Request $request, int $brand): RedirectResponse
    {
        $record = Brand::query()->findOrFail($brand);

        $data = $request->validate([
            'brand_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('brands', 'slug')->ignore($record->brand_id, 'brand_id'),
            ],
        ]);

        $record->update([
            'brand_name' => $data['brand_name'],
            'slug' => $data['slug'] ?? $this->uniqueSlug('brands', $data['brand_name'], (int) $record->brand_id),
        ]);

        return to_route('admin.modules.brands.index');
    }

    public function destroyBrand(int $brand): RedirectResponse
    {
        Brand::query()->findOrFail($brand)->delete();

        return back();
    }

    public function categories(): Response
    {
        return Inertia::render('admin/modules/Categories', [
            'categories' => Category::query()
                ->orderBy('category_name')
                ->get(['category_id', 'category_name', 'slug'])
                ->map(fn (Category $category): array => [
                    'id' => (int) $category->category_id,
                    'name' => $category->category_name,
                    'slug' => $category->slug,
                ]),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:categories,slug'],
        ]);

        Category::query()->create([
            'category_name' => $data['category_name'],
            'slug' => $data['slug'] ?? $this->uniqueSlug('categories', $data['category_name']),
        ]);

        return to_route('admin.modules.categories.index');
    }

    public function updateCategory(Request $request, int $category): RedirectResponse
    {
        $record = Category::query()->findOrFail($category);

        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('categories', 'slug')->ignore($record->category_id, 'category_id'),
            ],
        ]);

        $record->update([
            'category_name' => $data['category_name'],
            'slug' => $data['slug'] ?? $this->uniqueSlug('categories', $data['category_name'], (int) $record->category_id),
        ]);

        return to_route('admin.modules.categories.index');
    }

    public function destroyCategory(int $category): RedirectResponse
    {
        Category::query()->findOrFail($category)->delete();

        return back();
    }

    public function products(): Response
    {
        return Inertia::render('admin/modules/Products', [
            'products' => Product::query()
                ->with(['seller:seller_id,shop_name', 'brand:brand_id,brand_name', 'category:category_id,category_name', 'variants:variant_id,product_id,stock_quantity'])
                ->orderByDesc('product_id')
                ->get()
                ->map(fn (Product $product): array => [
                    'id' => (int) $product->product_id,
                    'sellerId' => (int) $product->seller_id,
                    'brandId' => (int) $product->brand_id,
                    'categoryId' => (int) $product->category_id,
                    'name' => $product->product_name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'basePrice' => (float) $product->base_price,
                    'status' => $product->status,
                    'sellerName' => $product->seller?->shop_name ?? '-',
                    'brandName' => $product->brand?->brand_name ?? '-',
                    'categoryName' => $product->category?->category_name ?? '-',
                    'stock' => (int) $product->variants->sum('stock_quantity'),
                ]),
            'brands' => Brand::query()->orderBy('brand_name')->get(['brand_id', 'brand_name'])->map(fn (Brand $brand): array => [
                'id' => (int) $brand->brand_id,
                'name' => $brand->brand_name,
            ]),
            'categories' => Category::query()->orderBy('category_name')->get(['category_id', 'category_name'])->map(fn (Category $category): array => [
                'id' => (int) $category->category_id,
                'name' => $category->category_name,
            ]),
            'sellers' => Seller::query()->orderBy('shop_name')->get(['seller_id', 'shop_name'])->map(fn (Seller $seller): array => [
                'id' => (int) $seller->seller_id,
                'name' => $seller->shop_name,
            ]),
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $data = $this->validateProductPayload($request);

        DB::transaction(function () use ($data): void {
            $product = Product::query()->create([
                'seller_id' => (int) $data['seller_id'],
                'brand_id' => (int) $data['brand_id'],
                'category_id' => (int) $data['category_id'],
                'product_name' => $data['product_name'],
                'slug' => $data['slug'] ?? $this->uniqueSlug('products', $data['product_name']),
                'description' => $data['description'],
                'base_price' => $data['base_price'],
                'status' => $data['status'],
            ]);

            foreach ($this->parseImageUrls($data['image_urls'] ?? null) as $index => $imageUrl) {
                ProductImage::query()->create([
                    'product_id' => $product->product_id,
                    'image_url' => $imageUrl,
                    'display_order' => $index,
                ]);
            }
        });

        return to_route('admin.modules.products.index');
    }

    public function updateProduct(Request $request, int $product): RedirectResponse
    {
        $record = Product::query()->findOrFail($product);
        $data = $this->validateProductPayload($request, (int) $record->product_id);

        DB::transaction(function () use ($record, $data): void {
            $record->update([
                'seller_id' => (int) $data['seller_id'],
                'brand_id' => (int) $data['brand_id'],
                'category_id' => (int) $data['category_id'],
                'product_name' => $data['product_name'],
                'slug' => $data['slug'] ?? $this->uniqueSlug('products', $data['product_name'], (int) $record->product_id),
                'description' => $data['description'],
                'base_price' => $data['base_price'],
                'status' => $data['status'],
            ]);

            DB::table('product_images')->where('product_id', $record->product_id)->delete();
            foreach ($this->parseImageUrls($data['image_urls'] ?? null) as $index => $imageUrl) {
                ProductImage::query()->create([
                    'product_id' => $record->product_id,
                    'image_url' => $imageUrl,
                    'display_order' => $index,
                ]);
            }
        });

        return to_route('admin.modules.products.index');
    }

    public function destroyProduct(int $product): RedirectResponse
    {
        $record = Product::query()->findOrFail($product);

        DB::transaction(function () use ($record): void {
            $variantIds = ProductVariant::query()
                ->where('product_id', $record->product_id)
                ->pluck('variant_id');

            if ($variantIds->isNotEmpty()) {
                DB::table('order_items')->whereIn('variant_id', $variantIds)->delete();
            }

            $record->delete();
        });

        return back();
    }

    public function variants(): Response
    {
        return Inertia::render('admin/modules/Variants', [
            'products' => Product::query()->orderBy('product_name')->get(['product_id', 'product_name'])->map(fn (Product $product): array => [
                'id' => (int) $product->product_id,
                'name' => $product->product_name,
            ]),
            'variants' => ProductVariant::query()
                ->with('product:product_id,product_name')
                ->orderByDesc('variant_id')
                ->get(['variant_id', 'product_id', 'ram', 'storage', 'color', 'price', 'stock_quantity'])
                ->map(fn (ProductVariant $variant): array => [
                    'id' => (int) $variant->variant_id,
                    'productId' => (int) $variant->product_id,
                    'productName' => $variant->product?->product_name ?? '-',
                    'ram' => $variant->ram,
                    'storage' => $variant->storage,
                    'color' => $variant->color,
                    'price' => (float) $variant->price,
                    'stockQuantity' => (int) $variant->stock_quantity,
                    'label' => $this->variantLabel($variant),
                ]),
        ]);
    }

    public function storeVariant(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,product_id'],
            'ram' => ['nullable', 'string', 'max:50'],
            'storage' => ['nullable', 'string', 'max:50'],
            'color' => ['nullable', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
        ]);

        ProductVariant::query()->create([
            'product_id' => (int) $data['product_id'],
            'ram' => $this->nullableText($data['ram'] ?? null),
            'storage' => $this->nullableText($data['storage'] ?? null),
            'color' => $this->nullableText($data['color'] ?? null),
            'price' => $data['price'],
            'stock_quantity' => (int) $data['stock_quantity'],
        ]);

        return to_route('admin.modules.variants.index');
    }

    public function updateVariant(Request $request, int $variant): RedirectResponse
    {
        $record = ProductVariant::query()->findOrFail($variant);

        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,product_id'],
            'ram' => ['nullable', 'string', 'max:50'],
            'storage' => ['nullable', 'string', 'max:50'],
            'color' => ['nullable', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
        ]);

        $record->update([
            'product_id' => (int) $data['product_id'],
            'ram' => $this->nullableText($data['ram'] ?? null),
            'storage' => $this->nullableText($data['storage'] ?? null),
            'color' => $this->nullableText($data['color'] ?? null),
            'price' => $data['price'],
            'stock_quantity' => (int) $data['stock_quantity'],
        ]);

        return to_route('admin.modules.variants.index');
    }

    public function destroyVariant(int $variant): RedirectResponse
    {
        $record = ProductVariant::query()->findOrFail($variant);

        DB::transaction(function () use ($record): void {
            DB::table('order_items')->where('variant_id', $record->variant_id)->delete();
            $record->delete();
        });

        return back();
    }

    public function stock(): Response
    {
        return Inertia::render('admin/modules/Stock', [
            'variants' => ProductVariant::query()
                ->with('product:product_id,product_name')
                ->orderBy('stock_quantity')
                ->get(['variant_id', 'product_id', 'ram', 'storage', 'color', 'stock_quantity'])
                ->map(fn (ProductVariant $variant): array => [
                    'id' => (int) $variant->variant_id,
                    'productName' => $variant->product?->product_name ?? '-',
                    'variantLabel' => $this->variantLabel($variant),
                    'stockQuantity' => (int) $variant->stock_quantity,
                ]),
        ]);
    }

    public function updateStock(Request $request, int $variant): RedirectResponse
    {
        $data = $request->validate([
            'stock_quantity' => ['required', 'integer', 'min:0'],
        ]);

        $record = ProductVariant::query()->findOrFail($variant);
        $record->update([
            'stock_quantity' => (int) $data['stock_quantity'],
        ]);

        return to_route('admin.modules.stock.index');
    }

    public function orders(): Response
    {
        return Inertia::render('admin/modules/Orders', [
            'orders' => Order::query()
                ->with(['buyer:buyer_id,user_id', 'buyer.user:id,full_name', 'items:order_item_id,order_id,variant_id,quantity,price', 'items.variant:variant_id,product_id', 'items.variant.product:product_id,product_name'])
                ->orderByDesc('order_id')
                ->get(['order_id', 'buyer_id', 'total_amount', 'order_status', 'created_at'])
                ->map(fn (Order $order): array => [
                    'id' => (int) $order->order_id,
                    'buyerName' => $order->buyer?->user?->full_name ?? 'Unknown Buyer',
                    'totalAmount' => (float) $order->total_amount,
                    'orderStatus' => $order->order_status,
                    'createdAt' => optional($order->created_at)?->toDateTimeString(),
                    'lineCount' => $order->items->sum('quantity'),
                    'items' => $order->items->map(fn ($item): array => [
                        'id' => (int) $item->order_item_id,
                        'productName' => $item->variant?->product?->product_name ?? '-',
                        'quantity' => (int) $item->quantity,
                        'price' => (float) $item->price,
                    ])->values(),
                ]),
            'statusOptions' => ['pending', 'processing', 'paid', 'shipped', 'delivered', 'cancelled'],
        ]);
    }

    public function updateOrder(Request $request, int $order): RedirectResponse
    {
        $data = $request->validate([
            'order_status' => ['required', 'string', 'max:50'],
        ]);

        $record = Order::query()->findOrFail($order);
        $record->update([
            'order_status' => $data['order_status'],
        ]);

        return to_route('admin.modules.orders.index');
    }

    public function payments(): Response
    {
        return Inertia::render('admin/modules/Payments', [
            'payments' => Payment::query()
                ->with(['order:order_id,buyer_id,total_amount,order_status', 'order.buyer:buyer_id,user_id', 'order.buyer.user:id,full_name'])
                ->orderByDesc('payment_id')
                ->get(['payment_id', 'order_id', 'method', 'status', 'paid_at'])
                ->map(fn (Payment $payment): array => [
                    'id' => (int) $payment->payment_id,
                    'orderId' => (int) $payment->order_id,
                    'buyerName' => $payment->order?->buyer?->user?->full_name ?? 'Unknown Buyer',
                    'orderTotal' => (float) ($payment->order?->total_amount ?? 0),
                    'orderStatus' => $payment->order?->order_status ?? '-',
                    'method' => $payment->method,
                    'status' => $payment->status,
                    'paidAt' => optional($payment->paid_at)?->format('Y-m-d\TH:i'),
                ]),
            'methodOptions' => ['cash', 'gcash', 'card', 'bank_transfer', 'cod'],
            'statusOptions' => ['pending', 'paid', 'failed', 'refunded'],
        ]);
    }

    public function updatePayment(Request $request, int $payment): RedirectResponse
    {
        $data = $request->validate([
            'method' => ['required', 'string', 'max:80'],
            'status' => ['required', 'string', 'max:80'],
            'paid_at' => ['nullable', 'date'],
        ]);

        $record = Payment::query()->findOrFail($payment);
        $record->update([
            'method' => $data['method'],
            'status' => $data['status'],
            'paid_at' => $data['paid_at'] ?? ($data['status'] === 'paid' ? now() : null),
        ]);

        return to_route('admin.modules.payments.index');
    }

    public function shipments(): Response
    {
        return Inertia::render('admin/modules/Shipments', [
            'shipments' => Shipment::query()
                ->with(['order:order_id,buyer_id,total_amount,order_status', 'order.buyer:buyer_id,user_id', 'order.buyer.user:id,full_name'])
                ->orderByDesc('shipment_id')
                ->get(['shipment_id', 'order_id', 'tracking_number', 'status'])
                ->map(fn (Shipment $shipment): array => [
                    'id' => (int) $shipment->shipment_id,
                    'orderId' => (int) $shipment->order_id,
                    'buyerName' => $shipment->order?->buyer?->user?->full_name ?? 'Unknown Buyer',
                    'orderTotal' => (float) ($shipment->order?->total_amount ?? 0),
                    'orderStatus' => $shipment->order?->order_status ?? '-',
                    'trackingNumber' => $shipment->tracking_number,
                    'status' => $shipment->status,
                ]),
            'statusOptions' => ['preparing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'failed', 'returned'],
        ]);
    }

    public function updateShipment(Request $request, int $shipment): RedirectResponse
    {
        $data = $request->validate([
            'tracking_number' => ['required', 'string', 'max:255', Rule::unique('shipments', 'tracking_number')->ignore($shipment, 'shipment_id')],
            'status' => ['required', 'string', 'max:80'],
        ]);

        $record = Shipment::query()->findOrFail($shipment);
        $record->update([
            'tracking_number' => $data['tracking_number'],
            'status' => $data['status'],
        ]);

        return to_route('admin.modules.shipments.index')
            ->with('success', 'Shipment updated successfully. Buyers can now see the shipment notification.');
    }

    public function reviews(): Response
    {
        return Inertia::render('admin/modules/Reviews', [
            'reviews' => Review::query()
                ->with(['buyer:buyer_id,user_id', 'buyer.user:id,full_name', 'product:product_id,product_name'])
                ->orderByDesc('review_id')
                ->get(['review_id', 'buyer_id', 'product_id', 'rating', 'comment', 'created_at'])
                ->map(fn (Review $review): array => [
                    'id' => (int) $review->review_id,
                    'buyerName' => $review->buyer?->user?->full_name ?? 'Unknown Buyer',
                    'productName' => $review->product?->product_name ?? '-',
                    'rating' => (int) $review->rating,
                    'comment' => $review->comment,
                    'createdAt' => optional($review->created_at)?->toDateTimeString(),
                ]),
        ]);
    }

    public function updateReview(Request $request, int $review): RedirectResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string'],
        ]);

        $record = Review::query()->findOrFail($review);
        $record->update([
            'rating' => (int) $data['rating'],
            'comment' => $this->nullableText($data['comment'] ?? null),
        ]);

        return to_route('admin.modules.reviews.index');
    }

    public function destroyReview(int $review): RedirectResponse
    {
        Review::query()->findOrFail($review)->delete();

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProductPayload(Request $request, ?int $productId = null): array
    {
        return $request->validate([
            'seller_id' => ['required', 'integer', 'exists:sellers,seller_id'],
            'brand_id' => ['required', 'integer', 'exists:brands,brand_id'],
            'category_id' => ['required', 'integer', 'exists:categories,category_id'],
            'product_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('products', 'slug')->ignore($productId, 'product_id'),
            ],
            'description' => ['required', 'string'],
            'base_price' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'max:50'],
            'image_urls' => ['nullable', 'string'],
        ]);
    }

    private function uniqueSlug(string $table, string $value, ?int $ignoreId = null): string
    {
        $base = Str::slug($value);
        $slug = $base;
        $counter = 1;
        $key = [
            'brands' => 'brand_id',
            'categories' => 'category_id',
            'products' => 'product_id',
        ][$table] ?? 'id';

        while (true) {
            $query = DB::table($table)->where('slug', $slug);

            if ($ignoreId !== null) {
                $query->where($key, '!=', $ignoreId);
            }

            if (! $query->exists()) {
                return $slug;
            }

            $slug = sprintf('%s-%d', $base, $counter);
            $counter++;
        }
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

    private function variantLabel(ProductVariant $variant): string
    {
        $parts = array_filter([
            $variant->ram,
            $variant->storage,
            $variant->color,
        ]);

        return count($parts) > 0 ? implode(' / ', $parts) : 'Standard';
    }
}
