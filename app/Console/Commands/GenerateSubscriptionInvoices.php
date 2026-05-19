<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Enums\InvoiceStatus;
use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\SubscriptionHistory;
use App\Models\User;
use App\Services\BillingService;
use App\Services\NotificationService;
use Carbon\Carbon;

class GenerateSubscriptionInvoices extends Command
{
    protected $signature = 'subscriptions:generate-invoices';
    protected $description = 'Génère les factures récurrentes pour les abonnements actifs';

    public function handle(NotificationService $notifications, BillingService $billingService)
    {
        $today = now()->toDateString();
        $adminId = User::where('role', 'admin')->first()?->id;

        $subscriptions = Subscription::with(['client', 'product'])
            ->where('status', SubscriptionStatus::Active->value)
            ->whereNotNull('next_invoice_date')
            ->whereDate('next_invoice_date', '<=', $today)
            ->get();

        if ($subscriptions->isEmpty()) {
            $this->info('Aucun abonnement à facturer aujourd\'hui.');
            return;
        }

        foreach ($subscriptions as $subscription) {
            $nextDate = Carbon::parse($subscription->next_invoice_date);
            $endDate = Carbon::parse($subscription->end_date);
            $oldStatus = $subscription->status;

            if ($subscription->end_date && $today > $endDate->toDateString()) {
                $subscription->status = SubscriptionStatus::Expired->value;
                $subscription->next_invoice_date = null;
                $subscription->save();

                SubscriptionHistory::create([
                    'subscription_id' => $subscription->id,
                    'old_status'      => $oldStatus,
                    'new_status'      => SubscriptionStatus::Expired->value,
                    'changed_at'      => now(),
                ]);

                if ($adminId) {
                    $notifications->sendUnique(
                        $adminId,
                        'Abonnement expiré',
                        "L'abonnement de {$subscription->client->name} est expiré.",
                        'subscription_expired',
                        Subscription::class,
                        $subscription->id,
                        ['subscription_id' => $subscription->id]
                    );
                }

                $this->info("Abonnement #{$subscription->id} expiré.");
                continue;
            }

            $invoice = $billingService->createInvoiceForSubscription($subscription);

            if ($adminId) {
                $notifications->sendUnique(
                    $adminId,
                    'Nouvelle facture générée',
                    "Une nouvelle facture #{$invoice->id} a été générée pour {$subscription->product->name}.",
                    'invoice_generated',
                    Invoice::class,
                    $invoice->id,
                    ['subscription_id' => $subscription->id]
                );
            }

            $this->info("Facture #{$invoice->id} générée pour l'abonnement #{$subscription->id}.");

            $subscription->next_invoice_date = $billingService->calculateNextInvoiceDate($nextDate->toDateString(), $subscription->type);

            if ($subscription->end_date && Carbon::parse($subscription->next_invoice_date)->gt($endDate)) {
                $subscription->status = SubscriptionStatus::Expired->value;
                $subscription->next_invoice_date = null;
            }

            $subscription->save();

            if ($oldStatus !== $subscription->status) {
                SubscriptionHistory::create([
                    'subscription_id' => $subscription->id,
                    'old_status'      => $oldStatus,
                    'new_status'      => $subscription->status,
                    'changed_at'      => now(),
                ]);
            }
        }

        if ($adminId) {
            $this->notifyExpiringSubscriptions($adminId, $notifications);
        }

        $this->info('Génération des factures d\'abonnement terminée.');
    }

    private function notifyExpiringSubscriptions(int $adminId, NotificationService $notifications): void
    {
        $today = now();
        $deadline = $today->copy()->addDays(3)->endOfDay();

        $subscriptions = Subscription::with(['client'])
            ->where('status', SubscriptionStatus::Active->value)
            ->whereBetween('end_date', [$today->toDateString(), $deadline->toDateString()])
            ->get();

        foreach ($subscriptions as $subscription) {
            $daysLeft = now()->diffInDays(Carbon::parse($subscription->end_date), false);
            if ($daysLeft < 0) {
                continue;
            }

            $notifications->sendUnique(
                $adminId,
                'Abonnement bientôt expiré',
                "L'abonnement de {$subscription->client->name} expire dans {$daysLeft} jour(s).",
                'subscription_expiring_soon',
                Subscription::class,
                $subscription->id,
                ['days_left' => $daysLeft, 'subscription_id' => $subscription->id]
            );
        }
    }
}
