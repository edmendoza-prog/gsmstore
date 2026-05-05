<?php

namespace App\Models;

use App\Models\Buyer;
use App\Models\CartItem;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cart extends Model
{
    use HasFactory;

    protected $primaryKey = 'cart_id';

    public $timestamps = false;

    protected $fillable = [
        'buyer_id',
    ];

    public function buyer(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Buyer');
    }

    public function items(): HasMany
    {
        return $this->hasMany('App\\Models\\CartItem');
    }
}