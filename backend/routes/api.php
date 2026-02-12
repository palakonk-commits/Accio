<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\TopupController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Accio API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::prefix('v1')->group(function () {

    // Home
    Route::get('/home', [HomeController::class, 'index']);

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    });

    // Products (public browsing)
    Route::get('/categories', [ProductController::class, 'categories']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);

    // Protected routes (JWT required)
    Route::middleware('jwt.auth')->group(function () {

        // Auth
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::post('/auth/refresh', [AuthController::class, 'refresh']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // User Profile
        Route::get('/user/profile', [UserController::class, 'profile']);
        Route::put('/user/profile', [UserController::class, 'updateProfile']);
        Route::put('/user/password', [UserController::class, 'changePassword']);

        // Orders
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/history', [OrderController::class, 'orderHistory']);
        Route::get('/orders/preorders', [OrderController::class, 'preorderHistory']);
        Route::get('/orders/{id}', [OrderController::class, 'show']);
        Route::post('/orders/{id}/claim', [OrderController::class, 'claim']);
        Route::post('/orders/{id}/report', [OrderController::class, 'report']);

        // Top-up
        Route::get('/topup/methods', [TopupController::class, 'paymentMethods']);
        Route::post('/topup', [TopupController::class, 'store']);
        Route::get('/topup/history', [TopupController::class, 'history']);
        Route::get('/topup/{transactionId}/status', [TopupController::class, 'status']);
    });
});
