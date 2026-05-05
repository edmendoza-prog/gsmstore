<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

function createCancelableOrder(): array
{
    $buyerUser = User::factory()->create(['role' => 'buyer']);
    $buyerId = DB::table('buyers')->insertGetId([
        'user_id' => $buyerUser->id,
        'default_address' => 'Test Address',
        'created_at' => now(),
    ], 'buyer_id');

    $sellerUser = User::factory()->create(['role' => 'seller']);
    $sellerId = DB::table('sellers')->insertGetId([
        'user_id' => $sellerUser->id,
        'shop_name' => 'Test Shop',
        'shop_logo' => null,
        'shop_description' => null,
        'rating' => 0,
        'created_at' => now(),
    ], 'seller_id');

    $brandId = DB::table('brands')->insertGetId([
        'brand_name' => 'Test Brand',
        'slug' => 'test-brand',
    ], 'brand_id');

    $categoryId = DB::table('categories')->insertGetId([
        'category_name' => 'Test Category',
        'slug' => 'test-category',
    ], 'category_id');

    $productId = DB::table('products')->insertGetId([
        'seller_id' => $sellerId,
        'brand_id' => $brandId,
        'category_id' => $categoryId,
        'product_name' => 'Test Phone',
        'slug' => 'test-phone',
        'description' => 'Test description',
        'base_price' => 1000,
        'status' => 'published',
        'created_at' => now(),
    ], 'product_id');

    $variantId = DB::table('product_variants')->insertGetId([
        'product_id' => $productId,
        'ram' => '8GB',
        'storage' => '128GB',
        'color' => 'Black',
        'price' => 1000,
        'stock_quantity' => 3,
    ], 'variant_id');

    $orderId = DB::table('orders')->insertGetId([
        'buyer_id' => $buyerId,
        'total_amount' => 1144,
        'order_status' => 'pending',
        'created_at' => now(),
    ], 'order_id');

    DB::table('payments')->insert([
        'order_id' => $orderId,
        'method' => 'cod',
        'status' => 'pending',
        'paid_at' => null,
    ]);

    DB::table('shipments')->insert([
        'order_id' => $orderId,
        'tracking_number' => 'TRK-TEST-000001',
        'status' => 'preparing',
    ]);

    DB::table('order_items')->insert([
        'order_id' => $orderId,
        'variant_id' => $variantId,
        'quantity' => 2,
        'price' => 1000,
    ]);

    DB::table('product_variants')
        ->where('variant_id', $variantId)
        ->decrement('stock_quantity', 2);

    return [$buyerUser, $orderId, $variantId];
}

test('buyer can cancel a pending order and stock is restored', function () {
    [$buyerUser, $orderId, $variantId] = createCancelableOrder();

    $this->actingAs($buyerUser)
        ->post("/buyer/orders/{$orderId}/cancel")
        ->assertRedirect('/buyer/orders');

    $this->assertDatabaseHas('orders', [
        'order_id' => $orderId,
        'order_status' => 'cancelled',
    ]);

    $this->assertDatabaseHas('payments', [
        'order_id' => $orderId,
        'status' => 'cancelled',
    ]);

    $this->assertDatabaseHas('shipments', [
        'order_id' => $orderId,
        'status' => 'cancelled',
    ]);

    $this->assertDatabaseHas('product_variants', [
        'variant_id' => $variantId,
        'stock_quantity' => 3,
    ]);
});

test('buyer cannot cancel an already processed order', function () {
    [$buyerUser, $orderId] = createCancelableOrder();

    DB::table('orders')
        ->where('order_id', $orderId)
        ->update(['order_status' => 'shipped']);

    $this->actingAs($buyerUser)
        ->from('/buyer/orders')
        ->post("/buyer/orders/{$orderId}/cancel")
        ->assertSessionHasErrors('order')
        ->assertRedirect('/buyer/orders');

    $this->assertDatabaseHas('orders', [
        'order_id' => $orderId,
        'order_status' => 'shipped',
    ]);
});