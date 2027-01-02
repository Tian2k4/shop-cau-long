<?php

use App\Models\Order;
use App\Services\OrderConfirmationService;
use App\Services\StripeWebhookService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('orders:retry-confirmations', function () {
    Order::query()->whereNotNull('confirmation_pending_at')->whereNull('email_sent_at')
        ->eachById(fn (Order $order) => app(OrderConfirmationService::class)->send($order->id));
})->purpose('Retry pending order confirmation emails');

Artisan::command('orders:expire-unpaid', function () {
    $ids = Order::query()->where('status', Order::STATUS_PENDING)
        ->where('stock_reserved', true)->where('created_at', '<', now()->subDay())
        ->whereDoesntHave('payments', fn ($query) => $query->where('status', 'pending'))
        ->pluck('id');
    foreach ($ids as $id) {
        DB::transaction(function () use ($id) {
            $order = Order::query()->lockForUpdate()->find($id);
            if (! $order || $order->status !== Order::STATUS_PENDING
                || $order->payments()->where('status', 'pending')->exists()) {
                return;
            }
            StripeWebhookService::releaseStock($order);
            $order->status = Order::STATUS_CANCELLED;
            $order->save();
        });
    }
})->purpose('Release stock reserved for abandoned orders without pending payments');

Schedule::command('orders:retry-confirmations')->everyMinute()->withoutOverlapping();
Schedule::command('orders:expire-unpaid')->everyFiveMinutes()->withoutOverlapping();
