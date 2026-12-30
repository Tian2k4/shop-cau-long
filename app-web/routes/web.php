<?php

use App\Http\Controllers\Api\V1\OAuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api/v1/auth/oauth/{provider}')
    ->where(['provider' => 'google|facebook'])
    ->name('api.v1.auth.oauth.')
    ->controller(OAuthController::class)
    ->group(function (): void {
        Route::get('/redirect', 'redirect')->name('redirect');
        Route::get('/callback', 'callback')->name('callback');
    });
