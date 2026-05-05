<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
	public function up(): void
	{
		Schema::create('product_images', function (Blueprint $table) {
			$table->id('image_id');
			$table->foreignId('product_id')->constrained('products', 'product_id')->cascadeOnDelete();
			$table->string('image_url');
			$table->integer('display_order')->default(0);
		});
	}

	public function down(): void
	{
		Schema::dropIfExists('product_images');
	}
};
