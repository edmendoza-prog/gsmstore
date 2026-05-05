<?php

namespace App\Models;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Seller extends Model
{
    use HasFactory;

    protected $primaryKey = 'seller_id';

    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'shop_name',
        'shop_logo',
        'shop_description',
        'rating',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'float',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\User');
    }

    public function products(): HasMany
    {
        return $this->hasMany('App\\Models\\Product');
    }
}