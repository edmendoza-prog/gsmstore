<?php

namespace App\Models;

use App\Models\Buyer;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Shipment;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    protected $primaryKey = 'order_id';

    public const UPDATED_AT = null;

    protected $fillable = [
        'buyer_id',
        'total_amount',
        'order_status',
    ];

    protected function casts(): array
    {
        return [
            'total_amount' => 'decimal:2',
        ];
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Buyer', 'buyer_id', 'buyer_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany('App\\Models\\OrderItem', 'order_id', 'order_id');
    }

    public function payment(): HasOne
    {
        return $this->hasOne('App\\Models\\Payment', 'order_id', 'order_id');
    }

    public function shipment(): HasOne
    {
        return $this->hasOne('App\\Models\\Shipment', 'order_id', 'order_id');
    }
}