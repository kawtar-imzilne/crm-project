<?php

namespace App\Console\Commands;

use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class CheckSubscriptionExpiry extends Command
{
    protected $signature = 'subscriptions:check-expiry';
    protected $description = 'Check for expiring subscriptions and send notifications';

    public function __construct(protected NotificationService $notifications)
    {
        parent::__construct();
    }

    public function handle()
    {
        $now = now();
        $this->info('Checking subscription expiry...');

        // 7 days before expiry
        $sevenDays = $now->copy()->addDays(7)->toDateString();
        $subscriptions7Days = Subscription::with('client')
            ->where('status', SubscriptionStatus::Active->value)
            ->whereDate('end_date', $sevenDays)
            ->get();

        foreach ($subscriptions7Days as $sub) {
            $this->sendExpiryNotification($sub, 7, 'expires_soon');
        }

        // 3 days before expiry
        $threeDays = $now->copy()->addDays(3)->toDateString();
        $subscriptions3Days = Subscription::with('client')
            ->where('status', SubscriptionStatus::Active->value)
            ->whereDate('end_date', $threeDays)
            ->get();

        foreach ($subscriptions3Days as $sub) {
            $this->sendExpiryNotification($sub, 3, 'expires_soon');
        }

        // Expires today
        $today = $now->toDateString();
        $subscriptionsToday = Subscription::with('client')
            ->where('status', SubscriptionStatus::Active->value)
            ->whereDate('end_date', $today)
            ->get();

        foreach ($subscriptionsToday as $sub) {
            $this->sendExpiryNotification($sub, 0, 'expires_today');
        }

        // Already expired - update status
        $expiredSubscriptions = Subscription::with('client')
            ->where('status', SubscriptionStatus::Active->value)
            ->whereDate('end_date', '<', $today)
            ->get();

        foreach ($expiredSubscriptions as $sub) {
            $sub->update(['status' => SubscriptionStatus::Expired->value]);
            $this->sendExpiryNotification($sub, 0, 'expired');
        }

        $this->info('Subscription expiry check completed.');
        return Command::SUCCESS;
    }

    protected function sendExpiryNotification(Subscription $subscription, int $days, string $type)
    {
        $client = $subscription->client;
        $productName = $subscription->product?->name ?? 'Abonnement';

        $messages = [
            'expires_soon' => [
                'title' => "Abonnement expire dans {$days} jours",
                'message' => "L'abonnement {$productName} pour {$client->name} expire dans {$days} jours (le {$subscription->end_date->format('d/m/Y')}).",
            ],
            'expires_today' => [
                'title' => "Abonnement expire aujourd'hui",
                'message' => "L'abonnement {$productName} pour {$client->name} expire aujourd'hui ({$subscription->end_date->format('d/m/Y')}).",
            ],
            'expired' => [
                'title' => 'Abonnement expiré',
                'message' => "L'abonnement {$productName} pour {$client->name} a expiré le {$subscription->end_date->format('d/m/Y')}.",
            ],
        ];

        $msg = $messages[$type];

        // Notify CRM users (admins)
        $admins = \App\Models\User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            $this->notifications->send(
                $admin->id,
                $msg['title'],
                $msg['message'],
                'subscription_expiry',
                Subscription::class,
                $subscription->id,
                ['days' => $days, 'type' => $type]
            );
        }

        // Notify client if they have a user account
        if ($client->user_id) {
            $this->notifications->send(
                $client->user_id,
                $msg['title'],
                $msg['message'],
                'subscription_expiry',
                Subscription::class,
                $subscription->id,
                ['days' => $days, 'type' => $type]
            );
        }

        $this->line("Notification sent for subscription #{$subscription->id} ({$type})");
    }
}
