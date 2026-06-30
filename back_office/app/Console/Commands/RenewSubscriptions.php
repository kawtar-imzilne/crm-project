<?php

namespace App\Console\Commands;

use App\Models\Subscription;
use App\Services\BillingService;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class RenewSubscriptions extends Command
{
    protected $signature = 'subscriptions:renew';
    protected $description = 'Auto-renew active subscriptions with auto_renew enabled';

    public function handle(BillingService $billingService, NotificationService $notifications)
    {
        $renewed = 0;
        $errors = 0;

        Subscription::dueForRenewal()->chunk(100, function ($subscriptions) use ($billingService, $notifications, &$renewed, &$errors) {
            foreach ($subscriptions as $subscription) {
                try {
                    $invoice = $billingService->renewSubscription($subscription);

                    $notifications->send(
                        null,
                        'Subscription Renewed',
                        "Subscription {$subscription->subscription_number} renewed. New invoice: {$invoice->invoice_number}.",
                        'subscription_renewed',
                        Subscription::class,
                        $subscription->id,
                        ['invoice_id' => $invoice->id]
                    );

                    $renewed++;
                } catch (\Exception $e) {
                    $errors++;
                    $this->error("Failed to renew subscription #{$subscription->id}: {$e->getMessage()}");
                }
            }
        });

        $this->info("Renewed: {$renewed}, Errors: {$errors}");
    }
}
