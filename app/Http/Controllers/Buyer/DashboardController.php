<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=900&q=80';

    private const PRODUCT_IMAGES = [
        'realme-gt-6' => [
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-3.jpg',
        ],
        'xiaomi-14t-pro' => [
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-3.jpg',
        ],
        'iphone-16-pro' => [
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-3.jpg',
        ],
        'rog-phone-9-pro' => [
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-3.jpg',
        ],
        'realme-13-pro' => [
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-13-pro-plus-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-13-pro-plus-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-13-pro-plus-3.jpg',
        ],
        'xiaomi-14' => [
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14-3.jpg',
        ],
        'iphone-15' => [
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-3.jpg',
        ],
        'rog-phone-8' => [
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-8-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-8-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-8-3.jpg',
        ],
    ];

    private const BRAND_FALLBACK_IMAGES = [
        'realme' => [
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-13-pro-plus-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt6-2.jpg',
        ],
        'xiaomi' => [
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-14t-pro-2.jpg',
        ],
        'iphone' => [
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-2.jpg',
        ],
        'rog' => [
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-8-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/asus/asus-rog-phone-9-pro-2.jpg',
        ],
    ];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));

        $products = DB::table('products')
            ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
            ->leftJoin('categories', 'categories.category_id', '=', 'products.category_id')
            ->leftJoin('product_variants', 'product_variants.product_id', '=', 'products.product_id')
            ->select([
                'products.product_id',
                'products.product_name',
                'products.slug',
                'products.description',
                'products.base_price',
                'products.status',
                'brands.brand_name',
                'brands.slug as brand_slug',
                'categories.category_name',
                DB::raw('COALESCE(MIN(product_variants.price), products.base_price) as min_price'),
                DB::raw('COALESCE(MAX(product_variants.price), products.base_price) as max_price'),
                DB::raw('COUNT(product_variants.variant_id) as variant_count'),
                DB::raw('COALESCE(SUM(product_variants.stock_quantity), 0) as total_stock'),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($searchQuery) use ($search): void {
                    $searchQuery
                        ->where('products.product_name', 'like', "%{$search}%")
                        ->orWhere('brands.brand_name', 'like', "%{$search}%")
                        ->orWhere('categories.category_name', 'like', "%{$search}%");
                });
            })
            ->groupBy([
                'products.product_id',
                'products.product_name',
                'products.slug',
                'products.description',
                'products.base_price',
                'products.status',
                'brands.brand_name',
                'brands.slug',
                'categories.category_name',
            ])
            ->orderByDesc('products.product_id')
            ->get()
            ->map(function (object $product): array {
                $imageSet = $this->resolveImageSet(
                    (int) $product->product_id,
                    (string) $product->slug,
                    $product->brand_slug ? (string) $product->brand_slug : null
                );

                return [
                    'id' => (int) $product->product_id,
                    'slug' => (string) $product->slug,
                    'productName' => (string) $product->product_name,
                    'brandName' => (string) ($product->brand_name ?? 'Unknown Brand'),
                    'categoryName' => (string) ($product->category_name ?? 'Mobile'),
                    'description' => Str::limit((string) ($product->description ?? ''), 115),
                    'status' => (string) $product->status,
                    'minPrice' => (float) $product->min_price,
                    'maxPrice' => (float) $product->max_price,
                    'variantCount' => (int) $product->variant_count,
                    'stock' => (int) $product->total_stock,
                    'imageUrl' => $imageSet[0] ?? self::FALLBACK_IMAGE,
                ];
            })
            ->values()
            ->all();

        $imageMap = $this->productImageMap(array_map(
            static fn (array $item): int => $item['id'],
            $products
        ));

        $products = array_map(function (array $product) use ($imageMap): array {
            $product['imageUrl'] = $imageMap[$product['id']][0] ?? $product['imageUrl'];

            return $product;
        }, $products);

        return Inertia::render('buyer/Dashboard', [
            'role' => 'buyer',
            'products' => $products,
            'filters' => [
                'q' => $search,
            ],
            'stats' => [
                'productCount' => count($products),
                'inStockCount' => collect($products)->where('stock', '>', 0)->count(),
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $product = DB::table('products')
            ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
            ->leftJoin('categories', 'categories.category_id', '=', 'products.category_id')
            ->select([
                'products.product_id',
                'products.product_name',
                'products.slug',
                'products.description',
                'products.base_price',
                'products.status',
                'products.category_id',
                'brands.brand_name',
                'brands.slug as brand_slug',
                'categories.category_name',
            ])
            ->where('products.slug', $slug)
            ->first();

        abort_if($product === null, 404);

        $variants = DB::table('product_variants')
            ->where('product_id', $product->product_id)
            ->orderBy('price')
            ->orderBy('variant_id')
            ->get()
            ->map(function (object $variant): array {
                return [
                    'id' => (int) $variant->variant_id,
                    'label' => $this->buildVariantLabel($variant),
                    'price' => (float) $variant->price,
                    'stock' => (int) $variant->stock_quantity,
                    'color' => $variant->color ? (string) $variant->color : null,
                    'ram' => $variant->ram ? (string) $variant->ram : null,
                    'storage' => $variant->storage ? (string) $variant->storage : null,
                ];
            })
            ->values();

        if ($variants->isEmpty()) {
            $variants = collect([[
                'id' => 0,
                'label' => 'Standard Model',
                'price' => (float) $product->base_price,
                'stock' => 0,
                'color' => null,
                'ram' => null,
                'storage' => null,
            ]]);
        }

        $imageSet = $this->resolveImageSet(
            (int) $product->product_id,
            (string) $product->slug,
            $product->brand_slug ? (string) $product->brand_slug : null
        );
        $minPrice = (float) $variants->min('price');
        $maxPrice = (float) $variants->max('price');
        $totalStock = (int) $variants->sum('stock');
        $referencePrice = $maxPrice > 0 ? $maxPrice : (float) $product->base_price;
        $oldPrice = round($referencePrice * 1.15, 2);
        $discountPercent = max(5, (int) round((($oldPrice - $minPrice) / max($oldPrice, 1)) * 100));
        $rating = min(5, 4.7 + (($product->product_id % 3) * 0.1));
        $ratingCount = (int) (120 + ($product->product_id * 9));
        $soldCount = (int) (100 + ($product->product_id * 17));

        $relatedProducts = DB::table('products')
            ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
            ->leftJoin('product_variants', 'product_variants.product_id', '=', 'products.product_id')
            ->select([
                'products.product_id',
                'products.product_name',
                'products.slug',
                'brands.brand_name',
                'brands.slug as brand_slug',
                DB::raw('COALESCE(MIN(product_variants.price), MIN(products.base_price)) as min_price'),
            ])
            ->where('products.category_id', $product->category_id)
            ->where('products.product_id', '!=', $product->product_id)
            ->groupBy([
                'products.product_id',
                'products.product_name',
                'products.slug',
                'brands.brand_name',
                'brands.slug',
            ])
            ->orderByDesc('products.product_id')
            ->limit(4)
            ->get()
            ->map(function (object $item): array {
                $imageSet = $this->resolveImageSet(
                    (int) $item->product_id,
                    (string) $item->slug,
                    $item->brand_slug ? (string) $item->brand_slug : null
                );

                return [
                    'id' => (int) $item->product_id,
                    'slug' => (string) $item->slug,
                    'productName' => (string) $item->product_name,
                    'brandName' => (string) ($item->brand_name ?? 'Unknown Brand'),
                    'price' => (float) $item->min_price,
                    'imageUrl' => $imageSet[0] ?? self::FALLBACK_IMAGE,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('buyer/ProductDetail', [
            'role' => 'buyer',
            'product' => [
                'id' => (int) $product->product_id,
                'slug' => (string) $product->slug,
                'productName' => (string) $product->product_name,
                'brandName' => (string) ($product->brand_name ?? 'Unknown Brand'),
                'categoryName' => (string) ($product->category_name ?? 'Mobile'),
                'description' => (string) ($product->description ?? ''),
                'status' => (string) $product->status,
                'rating' => round($rating, 1),
                'ratingCount' => $ratingCount,
                'soldCount' => $soldCount,
                'minPrice' => $minPrice,
                'maxPrice' => $maxPrice,
                'oldPrice' => $oldPrice,
                'discountPercent' => $discountPercent,
                'stock' => $totalStock,
                'images' => $imageSet,
                'variants' => $variants->all(),
            ],
            'relatedProducts' => $relatedProducts,
        ]);
    }

    public function cart(): Response
    {
        $buyerId = (int) (auth()->user()?->buyer?->buyer_id ?? 0);

        if ($buyerId <= 0) {
            return Inertia::render('buyer/Cart', [
                'items' => [],
                'summary' => [
                    'itemCount' => 0,
                    'subtotal' => 0,
                ],
            ]);
        }

        $cartId = DB::table('carts')
            ->where('buyer_id', $buyerId)
            ->value('cart_id');

        if ($cartId === null) {
            return Inertia::render('buyer/Cart', [
                'items' => [],
                'summary' => [
                    'itemCount' => 0,
                    'subtotal' => 0,
                ],
            ]);
        }

        $items = DB::table('cart_items')
            ->join('product_variants', 'product_variants.variant_id', '=', 'cart_items.variant_id')
            ->join('products', 'products.product_id', '=', 'product_variants.product_id')
            ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
            ->where('cart_items.cart_id', (int) $cartId)
            ->orderByDesc('cart_items.cart_item_id')
            ->get([
                'cart_items.cart_item_id',
                'cart_items.quantity',
                'product_variants.variant_id',
                'product_variants.price',
                'product_variants.stock_quantity',
                'product_variants.color',
                'product_variants.ram',
                'product_variants.storage',
                'products.product_name',
                'products.slug',
                'brands.brand_name',
            ])
            ->map(function (object $item): array {
                $variant = $this->buildVariantLabel((object) [
                    'color' => $item->color,
                    'ram' => $item->ram,
                    'storage' => $item->storage,
                ]);
                $quantity = (int) $item->quantity;
                $price = (float) $item->price;

                return [
                    'id' => (int) $item->cart_item_id,
                    'variantId' => (int) $item->variant_id,
                    'productName' => (string) $item->product_name,
                    'productSlug' => (string) $item->slug,
                    'brandName' => (string) ($item->brand_name ?? 'Unknown Brand'),
                    'variantLabel' => $variant,
                    'quantity' => $quantity,
                    'price' => $price,
                    'lineTotal' => $price * $quantity,
                    'stock' => (int) $item->stock_quantity,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('buyer/Cart', [
            'items' => $items,
            'summary' => [
                'itemCount' => collect($items)->sum('quantity'),
                'subtotal' => collect($items)->sum('lineTotal'),
            ],
        ]);
    }

    public function checkout(): Response|RedirectResponse
    {
        $checkout = session('checkout.buy_now');

        if (!is_array($checkout) || !isset($checkout['variant_id'], $checkout['quantity'])) {
            return to_route('buyer.dashboard')->with('status', 'Select a product first before checkout.');
        }

        $variantId = (int) $checkout['variant_id'];
        $quantity = max(1, (int) $checkout['quantity']);

        $variant = DB::table('product_variants')
            ->join('products', 'products.product_id', '=', 'product_variants.product_id')
            ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
            ->where('product_variants.variant_id', $variantId)
            ->first([
                'product_variants.variant_id',
                'product_variants.product_id',
                'product_variants.price',
                'product_variants.stock_quantity',
                'product_variants.color',
                'product_variants.ram',
                'product_variants.storage',
                'products.product_name',
                'products.slug',
                'brands.brand_name',
            ]);

        if ($variant === null) {
            session()->forget('checkout.buy_now');

            return to_route('buyer.dashboard')->with('status', 'The selected product variant is not available anymore.');
        }

        $imageUrl = DB::table('product_images')
            ->where('product_id', (int) $variant->product_id)
            ->orderBy('display_order')
            ->value('image_url');

        $unitPrice = (float) $variant->price;
        $subTotal = $unitPrice * $quantity;
        $shippingFee = 144.0;
        $voucherDiscount = 0.0;
        $user = auth()->user();
        $address = DB::table('addresses')
            ->where('user_id', (int) ($user?->id ?? 0))
            ->first(['street_address', 'barangay', 'city', 'province', 'postal_code']);

        $addressLine = collect([
            $address?->street_address,
            $address?->barangay,
            $address?->city,
            $address?->province,
            $address?->postal_code,
        ])
            ->filter(static fn ($value): bool => is_string($value) && trim($value) !== '')
            ->implode(', ');

        return Inertia::render('buyer/Checkout', [
            'checkout' => [
                'productName' => (string) $variant->product_name,
                'brandName' => (string) ($variant->brand_name ?? 'Unknown Brand'),
                'productSlug' => (string) $variant->slug,
                'variantLabel' => $this->buildVariantLabel((object) [
                    'color' => $variant->color,
                    'ram' => $variant->ram,
                    'storage' => $variant->storage,
                ]),
                'imageUrl' => is_string($imageUrl) && trim($imageUrl) !== '' ? $imageUrl : self::FALLBACK_IMAGE,
                'quantity' => $quantity,
                'stock' => (int) $variant->stock_quantity,
                'unitPrice' => $unitPrice,
                'subTotal' => $subTotal,
                'shippingFee' => $shippingFee,
                'voucherDiscount' => $voucherDiscount,
                'total' => max(0, $subTotal + $shippingFee - $voucherDiscount),
            ],
            'contact' => [
                'fullName' => (string) ($user?->full_name ?? 'Buyer'),
                'phoneNumber' => (string) ($user?->phone_number ?? ''),
                'address' => $addressLine !== '' ? $addressLine : (string) ($user?->buyer?->default_address ?? ''),
            ],
            'paymentMethods' => [
                ['value' => 'cash_on_delivery', 'label' => 'Cash on Delivery', 'description' => 'Pay when you receive your order.'],
                ['value' => 'gcash', 'label' => 'GCash e-Wallet', 'description' => 'Fast digital payment via GCash.'],
            ],
            'status' => session('status'),
        ]);
    }

    public function orders(): Response
    {
        $buyerId = (int) (auth()->user()?->buyer?->buyer_id ?? 0);

        if ($buyerId <= 0) {
            return Inertia::render('buyer/Orders', [
                'status' => session('status'),
                'orders' => [],
                'summary' => [
                    'orderCount' => 0,
                    'pendingCount' => 0,
                    'completedCount' => 0,
                ],
            ]);
        }

        $orders = DB::table('orders')
            ->leftJoin('payments', 'payments.order_id', '=', 'orders.order_id')
            ->leftJoin('shipments', 'shipments.order_id', '=', 'orders.order_id')
            ->select([
                'orders.order_id',
                'orders.total_amount',
                'orders.order_status',
                'orders.created_at',
                'payments.method as payment_method',
                'payments.status as payment_status',
                'payments.paid_at',
                'shipments.tracking_number',
                'shipments.status as shipment_status',
            ])
            ->where('orders.buyer_id', $buyerId)
            ->orderByDesc('orders.created_at')
            ->orderByDesc('orders.order_id')
            ->get();

        $orderIds = $orders->pluck('order_id')->map(static fn ($orderId): int => (int) $orderId)->all();

        $itemsByOrder = [];

        if ($orderIds !== []) {
            $orderItems = DB::table('order_items')
                ->join('product_variants', 'product_variants.variant_id', '=', 'order_items.variant_id')
                ->join('products', 'products.product_id', '=', 'product_variants.product_id')
                ->leftJoin('brands', 'brands.brand_id', '=', 'products.brand_id')
                ->leftJoin('sellers', 'sellers.seller_id', '=', 'products.seller_id')
                ->whereIn('order_items.order_id', $orderIds)
                ->orderBy('order_items.order_id')
                ->orderBy('order_items.order_item_id')
                ->get([
                    'order_items.order_id',
                    'order_items.quantity',
                    'order_items.price',
                    'products.product_id',
                    'product_variants.color',
                    'product_variants.ram',
                    'product_variants.storage',
                    'products.product_name',
                    'products.slug',
                    'brands.brand_name',
                    'brands.slug as brand_slug',
                    'sellers.shop_name',
                ]);

            foreach ($orderItems as $item) {
                $orderId = (int) $item->order_id;

                if (!array_key_exists($orderId, $itemsByOrder)) {
                    $itemsByOrder[$orderId] = [];
                }

                $imageSet = $this->resolveImageSet(
                    (int) $item->product_id,
                    (string) $item->slug,
                    $item->brand_slug ? (string) $item->brand_slug : null
                );

                $itemsByOrder[$orderId][] = [
                    'productName' => (string) $item->product_name,
                    'productSlug' => (string) $item->slug,
                    'brandName' => (string) ($item->brand_name ?? 'Unknown Brand'),
                    'shopName' => (string) ($item->shop_name ?? $item->brand_name ?? 'Seller'),
                    'variantLabel' => $this->buildVariantLabel((object) [
                        'color' => $item->color,
                        'ram' => $item->ram,
                        'storage' => $item->storage,
                    ]),
                    'imageUrl' => $imageSet[0] ?? self::FALLBACK_IMAGE,
                    'quantity' => (int) $item->quantity,
                    'price' => (float) $item->price,
                    'lineTotal' => (float) $item->price * (int) $item->quantity,
                ];
            }
        }

        $orders = $orders->map(function (object $order) use ($itemsByOrder): array {
            $orderId = (int) $order->order_id;
            $orderStatus = strtolower((string) $order->order_status);
            $paymentStatus = strtolower((string) ($order->payment_status ?? 'pending'));
            $shipmentStatus = strtolower((string) ($order->shipment_status ?? 'preparing'));

            return [
                'id' => $orderId,
                'totalAmount' => (float) $order->total_amount,
                'orderStatus' => (string) $order->order_status,
                'createdAt' => (string) $order->created_at,
                'paymentMethod' => $order->payment_method ? (string) $order->payment_method : null,
                'paymentStatus' => $order->payment_status ? (string) $order->payment_status : null,
                'paidAt' => $order->paid_at ? (string) $order->paid_at : null,
                'trackingNumber' => $order->tracking_number ? (string) $order->tracking_number : null,
                'shipmentStatus' => $order->shipment_status ? (string) $order->shipment_status : null,
                'canCancel' => $orderStatus === 'pending' && $paymentStatus === 'pending' && $shipmentStatus === 'preparing',
                'items' => $itemsByOrder[$orderId] ?? [],
            ];
        })->values()->all();

        return Inertia::render('buyer/Orders', [
            'status' => session('status'),
            'orders' => $orders,
            'summary' => [
                'orderCount' => count($orders),
                'pendingCount' => collect($orders)->where('orderStatus', 'pending')->count(),
                'completedCount' => collect($orders)->where('orderStatus', 'completed')->count(),
            ],
        ]);
    }

    /**
     * @return list<string>
     */
    private function resolveImageSet(int $productId, string $productSlug, ?string $brandSlug): array
    {
        $databaseImages = DB::table('product_images')
            ->where('product_id', $productId)
            ->orderBy('display_order')
            ->pluck('image_url')
            ->filter(static fn (mixed $url): bool => is_string($url) && trim($url) !== '')
            ->values()
            ->all();

        if ($databaseImages !== []) {
            return $databaseImages;
        }

        if (array_key_exists($productSlug, self::PRODUCT_IMAGES)) {
            return self::PRODUCT_IMAGES[$productSlug];
        }

        if ($brandSlug !== null && array_key_exists($brandSlug, self::BRAND_FALLBACK_IMAGES)) {
            return self::BRAND_FALLBACK_IMAGES[$brandSlug];
        }

        return [self::FALLBACK_IMAGE, self::FALLBACK_IMAGE, self::FALLBACK_IMAGE];
    }

    /**
     * @param list<int> $productIds
     * @return array<int, list<string>>
     */
    private function productImageMap(array $productIds): array
    {
        if ($productIds === []) {
            return [];
        }

        $imageRows = DB::table('product_images')
            ->whereIn('product_id', $productIds)
            ->orderBy('display_order')
            ->get(['product_id', 'image_url']);

        $map = [];

        foreach ($imageRows as $row) {
            if (!is_string($row->image_url) || trim($row->image_url) === '') {
                continue;
            }

            $productId = (int) $row->product_id;

            if (!array_key_exists($productId, $map)) {
                $map[$productId] = [];
            }

            $map[$productId][] = $row->image_url;
        }

        return $map;
    }

    private function buildVariantLabel(object $variant): string
    {
        $parts = [];

        if (!empty($variant->color)) {
            $parts[] = (string) $variant->color;
        }

        if (!empty($variant->ram)) {
            $parts[] = (string) $variant->ram;
        }

        if (!empty($variant->storage)) {
            $parts[] = (string) $variant->storage;
        }

        if ($parts === []) {
            return 'Standard Model';
        }

        return implode(' / ', $parts);
    }
}
