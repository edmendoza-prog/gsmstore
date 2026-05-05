<?php

namespace App\Models;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductImage extends Model
{
	use HasFactory;

	protected $primaryKey = 'image_id';

	public $timestamps = false;

	protected $fillable = [
		'product_id',
		'image_url',
		'display_order',
	];

	protected function casts(): array
	{
		return [
			'display_order' => 'integer',
		];
	}

	public function product(): BelongsTo
	{
		return $this->belongsTo('App\\Models\\Product');
	}
}
