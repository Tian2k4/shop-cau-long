<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PaymentStatusController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\StripeWebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);
Route::post('/v1/payments/stripe/webhook', StripeWebhookController::class)->name('api.v1.payments.stripe.webhook');

Route::prefix('v1')->group(function (): void {
    Route::prefix('auth')->name('api.v1.auth.')->controller(AuthController::class)->group(function (): void {
        Route::post('/register', 'register')->middleware('throttle:6,1')->name('register');
        Route::post('/login', 'login')->middleware('throttle:6,1')->name('login');
        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', 'me')->name('me');
            Route::post('/logout', 'logout')->name('logout');
        });
    });

    Route::middleware(['auth:sanctum', 'role:admin'])->get('/admin/session', [AuthController::class, 'adminSession'])->name('api.v1.admin.session');

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{idOrSlug}', [ProductController::class, 'show']);

    Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function (): void {
        Route::get('/products', [ProductController::class, 'adminIndex']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::patch('/categories/{category}', [CategoryController::class, 'update']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::patch('/products/{product}', [ProductController::class, 'update']);
        Route::put('/products/{product}', [ProductController::class, 'update']);
        Route::delete('/products/{product}', [ProductController::class, 'destroy']);
    });

    Route::middleware('auth:sanctum')->post('/orders/{order}/checkout-session', [CheckoutController::class, 'store'])->name('api.v1.orders.checkout-session');
    Route::middleware('auth:sanctum')->get('/orders/{order}/payment-status', [PaymentStatusController::class, 'show'])->name('api.v1.orders.payment-status');
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/cart', [CartController::class, 'show']);
    Route::post('/cart/items', [CartController::class, 'store']);
    Route::patch('/cart/items/{cartItem}', [CartController::class, 'update']);
    Route::delete('/cart/items/{cartItem}', [CartController::class, 'destroy']);

    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
});
