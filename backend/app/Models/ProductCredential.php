<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Services\EncryptionService;

class ProductCredential extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'credentials_encrypted',
        'is_sold',
        'sold_to_user_id',
        'sold_at',
    ];

    protected $hidden = [
        'credentials_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'is_sold' => 'boolean',
            'sold_at' => 'datetime',
        ];
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function soldToUser()
    {
        return $this->belongsTo(User::class, 'sold_to_user_id');
    }

    public function orderCredentials()
    {
        return $this->hasMany(OrderCredential::class);
    }

    /**
     * Get decrypted credentials.
     */
    public function getDecryptedCredentials(): array
    {
        $encryptionService = app(EncryptionService::class);
        return $encryptionService->decrypt($this->credentials_encrypted);
    }

    /**
     * Set encrypted credentials.
     */
    public function setCredentials(array $data): void
    {
        $encryptionService = app(EncryptionService::class);
        $this->credentials_encrypted = $encryptionService->encrypt($data);
    }

    /**
     * Mark credential as sold.
     */
    public function markAsSold(int $userId): void
    {
        $this->update([
            'is_sold' => true,
            'sold_to_user_id' => $userId,
            'sold_at' => now(),
        ]);
    }
}
