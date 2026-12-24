<?php

use App\Http\Controllers\HealthController;
use App\Http\Controllers\Api\V1\StripeCheckoutController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::prefix('v1')->post('/orders/{orderCode}/stripe-checkout', StripeCheckoutController::class);
