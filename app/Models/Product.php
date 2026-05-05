<?php

namespace App\Models;

use App\Models\Brand;
use App\Models\Category;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $primaryKey = 'product_id';

    public const UPDATED_AT = null;

    protected $fillable = [
        'seller_id',
        'brand_id',
        'category_id',
        'product_name',
        'slug',
        'description',
        'base_price',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'base_price' => 'decimal:2',
        ];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Seller', 'seller_id', 'seller_id');
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Brand', 'brand_id', 'brand_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Category', 'category_id', 'category_id');
    }

    public function variants(): HasMany
    {
        return $this->hasMany('App\\Models\\ProductVariant', 'product_id', 'product_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany('App\\Models\\ProductImage', 'product_id', 'product_id');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany('App\\Models\\Review', 'product_id', 'product_id');
    }
}