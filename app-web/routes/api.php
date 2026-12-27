<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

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
});
