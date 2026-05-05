<?php

namespace App\Models;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Buyer extends Model
{
    use HasFactory;

    protected $primaryKey = 'buyer_id';

    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'default_address',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo('App\\Models\\User');
    }

    public function cart(): HasOne
    {
        return $this->hasOne('App\\Models\\Cart', 'buyer_id', 'buyer_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany('App\\Models\\Order', 'buyer_id', 'buyer_id');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany('App\\Models\\Review', 'buyer_id', 'buyer_id');
    }
}