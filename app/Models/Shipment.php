<?php

namespace App\Models;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    use HasFactory;

    protected $primaryKey = 'shipment_id';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'tracking_number',
        'status',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\Order', 'order_id', 'order_id');
    }
}