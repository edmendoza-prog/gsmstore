<?php

use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ManagementController as AdminManagementController;
use App\Http\Controllers\Admin\PosController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Buyer\ActionController as BuyerActionController;
use App\Http\Controllers\Buyer\DashboardController as BuyerDashboardController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return Inertia::render('LandingPage');
})->name('landing');

Route::get('/dashboard', function () {
    $user = auth()->user();

    $routeName = match ($user?->role) {
        'buyer' => 'buyer.dashboard',
        default => 'admin.dashboard',
    };

    return redirect()->route($routeName);
})->middleware('auth')->name('dashboard');

Route::middleware(['auth', 'role:seller,admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminManagementController::class, 'overview'])->name('dashboard');
    Route::get('/pos', [PosController::class, 'index'])->name('pos');
    Route::get('/modules/overview', [AdminManagementController::class, 'overview'])->name('modules.overview');
    Route::get('/modules/brands', [AdminManagementController::class, 'brands'])->name('modules.brands.index');
    Route::post('/modules/brands', [AdminManagementController::class, 'storeBrand'])->name('modules.brands.store');
    Route::put('/modules/brands/{brand}', [AdminManagementController::class, 'updateBrand'])->name('modules.brands.update');
    Route::delete('/modules/brands/{brand}', [AdminManagementController::class, 'destroyBrand'])->name('modules.brands.destroy');
    Route::get('/modules/categories', [AdminManagementController::class, 'categories'])->name('modules.categories.index');
    Route::post('/modules/categories', [AdminManagementController::class, 'storeCategory'])->name('modules.categories.store');
    Route::put('/modules/categories/{category}', [AdminManagementController::class, 'updateCategory'])->name('modules.categories.update');
    Route::delete('/modules/categories/{category}', [AdminManagementController::class, 'destroyCategory'])->name('modules.categories.destroy');
    Route::get('/modules/products', [AdminManagementController::class, 'products'])->name('modules.products.index');
    Route::post('/modules/products', [AdminManagementController::class, 'storeProduct'])->name('modules.products.store');
    Route::put('/modules/products/{product}', [AdminManagementController::class, 'updateProduct'])->name('modules.products.update');
    Route::delete('/modules/products/{product}', [AdminManagementController::class, 'destroyProduct'])->name('modules.products.destroy');
    Route::get('/modules/variants', [AdminManagementController::class, 'variants'])->name('modules.variants.index');
    Route::post('/modules/variants', [AdminManagementController::class, 'storeVariant'])->name('modules.variants.store');
    Route::put('/modules/variants/{variant}', [AdminManagementController::class, 'updateVariant'])->name('modules.variants.update');
    Route::delete('/modules/variants/{variant}', [AdminManagementController::class, 'destroyVariant'])->name('modules.variants.destroy');
    Route::get('/modules/stock', [AdminManagementController::class, 'stock'])->name('modules.stock.index');
    Route::put('/modules/stock/{variant}', [AdminManagementController::class, 'updateStock'])->name('modules.stock.update');
    Route::get('/modules/orders', [AdminManagementController::class, 'orders'])->name('modules.orders.index');
    Route::put('/modules/orders/{order}', [AdminManagementController::class, 'updateOrder'])->name('modules.orders.update');
    Route::get('/modules/payments', [AdminManagementController::class, 'payments'])->name('modules.payments.index');
    Route::put('/modules/payments/{payment}', [AdminManagementController::class, 'updatePayment'])->name('modules.payments.update');
    Route::get('/modules/shipments', [AdminManagementController::class, 'shipments'])->name('modules.shipments.index');
    Route::put('/modules/shipments/{shipment}', [AdminManagementController::class, 'updateShipment'])->name('modules.shipments.update');
    Route::get('/modules/reviews', [AdminManagementController::class, 'reviews'])->name('modules.reviews.index');
    Route::put('/modules/reviews/{review}', [AdminManagementController::class, 'updateReview'])->name('modules.reviews.update');
    Route::delete('/modules/reviews/{review}', [AdminManagementController::class, 'destroyReview'])->name('modules.reviews.destroy');

    Route::post('/dashboard/brands', [AdminDashboardController::class, 'storeBrand'])->name('dashboard.brands.store');
    Route::post('/dashboard/categories', [AdminDashboardController::class, 'storeCategory'])->name('dashboard.categories.store');
    Route::post('/dashboard/products', [AdminDashboardController::class, 'storeProduct'])->name('dashboard.products.store');

    Route::get('/brands', [BrandController::class, 'index'])->name('brands.index');
    Route::post('/brands', [BrandController::class, 'store'])->name('brands.store');
    Route::get('/brands/{brand}', [BrandController::class, 'show'])->name('brands.show');
    Route::put('/brands/{brand}', [BrandController::class, 'update'])->name('brands.update');
    Route::delete('/brands/{brand}', [BrandController::class, 'destroy'])->name('brands.destroy');

    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::get('/categories/{category}', [CategoryController::class, 'show'])->name('categories.show');
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show');
    Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
});

Route::middleware(['auth', 'role:seller,admin'])->prefix('seller')->name('seller.')->group(function () {
    Route::redirect('/dashboard', '/admin/dashboard')->name('dashboard');
});

Route::middleware(['auth', 'role:buyer'])->prefix('buyer')->name('buyer.')->group(function () {
    Route::get('/dashboard', [BuyerDashboardController::class, 'index'])->name('dashboard');
    Route::get('/cart', [BuyerDashboardController::class, 'cart'])->name('cart');
    Route::get('/checkout', [BuyerDashboardController::class, 'checkout'])->name('checkout');
    Route::get('/orders', [BuyerDashboardController::class, 'orders'])->name('orders');
    Route::post('/orders/{order}/cancel', [BuyerActionController::class, 'cancelOrder'])->name('orders.cancel');
    Route::get('/products/{slug}', [BuyerDashboardController::class, 'show'])->name('products.show');
    Route::post('/cart-items', [BuyerActionController::class, 'addToCart'])->name('cart-items.store');
    Route::post('/cart/checkout', [BuyerActionController::class, 'checkoutFromCart'])->name('cart.checkout');
    Route::post('/orders/buy-now', [BuyerActionController::class, 'buyNow'])->name('orders.buy-now');
    Route::post('/checkout/place-order', [BuyerActionController::class, 'placeOrder'])->name('checkout.place-order');
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';
