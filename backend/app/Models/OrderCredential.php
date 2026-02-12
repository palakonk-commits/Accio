<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderCredential extends Model
{
    protected $fillable = [
        'order_id',
        'product_credential_id',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function productCredential()
    {
        return $this->belongsTo(ProductCredential::class);
    }
}
