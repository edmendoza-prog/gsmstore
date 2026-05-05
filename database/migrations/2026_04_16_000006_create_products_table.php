<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id('product_id');
            $table->foreignId('seller_id')->constrained('sellers', 'seller_id')->cascadeOnDelete();
            $table->foreignId('brand_id')->constrained('brands', 'brand_id')->restrictOnDelete();
            $table->foreignId('category_id')->constrained('categories', 'category_id')->restrictOnDelete();
            $table->string('product_name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->decimal('base_price', 12, 2);
            $table->string('status')->default('draft');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};