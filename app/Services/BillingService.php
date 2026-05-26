<?php

namespace App\Services;

use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Payment;
use App\Models\PaymentHistory;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class BillingService
{
    public function calculateNextInvoiceDate(string $startDate, string $type): string
    {
        $date = Carbon::parse($startDate);

        return $type === 'yearly'
            ? $date->addYear()->toDateString()
            : $date->addMonth()->toDateString();
    }

    /**
     * Générer une facture à partir d'un abonnement avec ses items
     * Crée une facture avec tous les items de l'abonnement
     */
    public function generateInvoiceFromSubscription(Subscription $subscription): Invoice
    {
        $subscription->loadMissing('items.product', 'client');

        if ($subscription->items->isEmpty()) {
            throw new \Exception('L\'abonnement n\'a pas d\'items. Impossible de générer une facture.');
        }

        return DB::transaction(function () use ($subscription) {
            // Calculer le montant total
            $totalAmount = $subscription->items->sum('total_price');

            // Créer la facture
            $invoice = Invoice::create([
                'client_id' => $subscription->client_id,
                'subscription_id' => $subscription->id,
                'total_amount' => $totalAmount,
                'status' => InvoiceStatus::Pending->value,
                'issued_date' => now()->toDateString(),
                'due_date' => now()->addDays(30)->toDateString(),
            ]);

            // Créer les items de facture à partir des items d'abonnement
            foreach ($subscription->items as $subItem) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'product_id' => $subItem->product_id,
                    'quantity' => $subItem->quantity,
                    'price' => $subItem->unit_price,
                ]);
            }

            // Créer la relation dans subscription_invoices
            $invoice->subscriptions()->attach($subscription->id, [
                'invoice_type' => 'renewal',
                'period_start' => $subscription->start_date->toDateString(),
                'period_end' => $subscription->end_date->toDateString(),
            ]);

            // Mettre à jour la date de prochaine facture
            if ($subscription->auto_renew) {
                $subscription->next_invoice_date = $this->calculateNextInvoiceDate(
                    $subscription->next_invoice_date ?? $subscription->start_date,
                    $subscription->billing_cycle ?? $subscription->type
                );
                $subscription->save();
            }

            return $invoice->fresh('items.product', 'subscriptions');
        });
    }

    public function createInvoiceFromData(array $data): Invoice
    {
        return DB::transaction(function () use ($data) {
            $invoice = Invoice::create([
                'client_id'      => $data['client_id'],
                'subscription_id'=> $data['subscription_id'] ?? null,
                'total_amount'   => $data['total_amount'],
                'status'         => $data['status'],
                'issued_date'    => $data['issued_date'] ?? now()->toDateString(),
                'due_date'       => $data['due_date'],
            ]);

            foreach ($data['items'] as $item) {
                $this->createInvoiceItem($invoice, $item['product_id'], $item['quantity'], $item['price']);
            }

            return $invoice->fresh('client', 'subscription', 'items.product', 'payments');
        });
    }

    public function recordPayment(Invoice $invoice, array $data): Payment
    {
        return DB::transaction(function () use ($invoice, $data) {
            $payment = $invoice->payments()->create([
                'amount'         => $data['amount'],
                'payment_method' => $data['payment_method'] ?? null,
                'payment_date'   => $data['payment_date'],
            ]);

            PaymentHistory::create([
                'payment_id' => $payment->id,
                'status'     => 'posted',
                'changed_at' => now(),
            ]);

            $this->refreshInvoiceStatus($invoice);

            return $payment->fresh('invoice');
        });
    }

    public function refreshInvoiceStatus(Invoice $invoice): Invoice
    {
        $invoice->load('payments');
        $totalPaid = $invoice->payments->sum('amount');

        if ($totalPaid >= $invoice->total_amount) {
            $invoice->status = InvoiceStatus::Paid->value;
        } elseif ($invoice->status !== InvoiceStatus::Cancelled->value
            && $invoice->due_date
            && $invoice->due_date->isPast()) {
            $invoice->status = InvoiceStatus::Overdue->value;
        } else {
            $invoice->status = InvoiceStatus::Pending->value;
        }

        $invoice->save();

        return $invoice;
    }

    public function markOverdueInvoices(): void
    {
        Invoice::where('status', InvoiceStatus::Pending->value)
            ->whereDate('due_date', '<', now())
            ->update(['status' => InvoiceStatus::Overdue->value]);
    }

    public function isInvoiceOverdue(Invoice $invoice): bool
    {
        return $invoice->status === InvoiceStatus::Pending->value && $invoice->due_date?->lt(now());
    }

    private function resolveSubscriptionAmount(Subscription $subscription): float
    {
        $subscription->loadMissing('product');

        return $subscription->type === 'yearly'
            ? (float) $subscription->product->price * 12
            : (float) $subscription->product->price;
    }

    private function createInvoiceItem(Invoice $invoice, int $productId, int $quantity, float $price): void
    {
        $invoice->items()->create([
            'product_id' => $productId,
            'quantity'   => $quantity,
            'price'      => $price,
        ]);
    }
}
