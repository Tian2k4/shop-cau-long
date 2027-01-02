<?php

namespace App\Services;

use App\Mail\OrderPaidConfirmation;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class OrderConfirmationService
{
    public function send(int $orderId): void
    {
        try {
            DB::transaction(function () use ($orderId) {
                $order = Order::query()->lockForUpdate()->find($orderId);
                if (! $order || $order->status !== Order::STATUS_PAID
                    || ! $order->confirmation_pending_at || $order->email_sent_at) {
                    return;
                }
                $order->load(['items', 'user']);
                if (! $order->user?->email) {
                    return;
                }
                $mailer = (string) config('mail.default');
                $transport = config("mail.mailers.{$mailer}.transport");
                if (! app()->environment('testing') && $transport !== 'smtp') {
                    return;
                }
                Mail::to($order->user->email)->send(new OrderPaidConfirmation($order));
                $order->email_sent_at = now();
                $order->confirmation_pending_at = null;
                $order->save();
            });
        } catch (Throwable) {
            Log::warning('Order confirmation delivery failed; retry remains pending.', ['order_id' => $orderId]);
        }
    }
}
