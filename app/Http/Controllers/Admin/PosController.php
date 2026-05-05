<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(Request $request): Response
    {
        $products = Product::query()
            ->with(['variants:variant_id,product_id,price,stock_quantity'])
            ->where('status', 'active')
            ->orderBy('product_name')
            ->limit(100)
            ->get(['product_id', 'product_name', 'base_price'])
            ->map(function (Product $product): array {
                /** @var ProductVariant|null $variant */
                $variant = $product->variants->first();

                return [
                    'id' => (int) $product->product_id,
                    'name' => $product->product_name,
                    'price' => $variant ? (float) $variant->price : (float) $product->base_price,
                    'stock' => $variant ? (int) $variant->stock_quantity : 0,
                ];
            })
            ->values();

        return Inertia::render('admin/Pos', [
            'role' => 'seller',
            'products' => $products,
        ]);
    }
}
