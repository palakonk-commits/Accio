<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'description',
        'detailed_description',
        'image',
        'price',
        'stock',
        'is_active',
        'is_preorder',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_active' => 'boolean',
            'is_preorder' => 'boolean',
        ];
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function credentials()
    {
        return $this->hasMany(ProductCredential::class);
    }

    public function availableCredentials()
    {
        return $this->hasMany(ProductCredential::class)->where('is_sold', false);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function getAvailableStockAttribute(): int
    {
        return $this->availableCredentials()->count();
    }
}
