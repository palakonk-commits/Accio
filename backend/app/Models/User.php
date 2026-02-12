<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'username',
        'email',
        'password',
        'avatar',
        'role',
        'credit_balance',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'credit_balance' => 'decimal:2',
        ];
    }

    // JWT methods
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'username' => $this->username,
            'role' => $this->role,
        ];
    }

    // Relationships
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function topups()
    {
        return $this->hasMany(Topup::class);
    }

    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    // Helpers
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function hasSufficientBalance(float $amount): bool
    {
        return $this->credit_balance >= $amount;
    }

    public function deductBalance(float $amount): void
    {
        $this->decrement('credit_balance', $amount);
    }

    public function addBalance(float $amount): void
    {
        $this->increment('credit_balance', $amount);
    }
}
