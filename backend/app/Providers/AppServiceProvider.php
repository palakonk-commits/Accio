<?php

namespace App\Providers;

use App\Services\EncryptionService;
use App\Services\OrderService;
use App\Services\TopupService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(EncryptionService::class);
        $this->app->singleton(OrderService::class);
        $this->app->singleton(TopupService::class);
    }

    public function boot(): void
    {
        //
    }
}
