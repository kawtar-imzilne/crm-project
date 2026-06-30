<?php

namespace App\Services;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Payment;
use App\Models\PaymentHistory;
use App\Models\Subscription;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class BillingService
{
    /**
     * Auto-manage subscription status based on payment_status and end_date.
     */
    public function syncSubscriptionStatus(Subscription $subscription): Subscription
    {
        if ($subscription->status === 'suspended') {
            return $subscription;
        }

        if ($subscription->end_date && Carbon::parse($subscription->end_date)->isPast()) {
            $subscription->status = 'expired';
        } elseif ($subscription->payment_status === 'paid') {
            $subscription->status = 'active';
        } elseif ($subscription->payment_status === 'pending' || $subscription->payment_status === 'failed') {
            $subscription->status = 'pending';
        }

        $subscription->saveQuietly();

        return $subscription;
    }

    /**
     * Calculate renewal_date and end_date based on start_date and billing_cycle.
     */
    public function calculateDates(string $startDate, string $billingCycle): array
    {
        $start = Carbon::parse($startDate);

        if ($billingCycle === 'yearly') {
            $end = $start->copy()->addYear();
            $renewal = $start->copy()->addYear();
        } else {
            $end = $start->copy()->addMonth();
            $renewal = $start->copy()->addMonth();
        }

        return [
            'renewal_date' => $renewal->toDateString(),
            'end_date' => $end->toDateString(),
        ];
    }

    public function calculateNextInvoiceDate(string $currentDate, string $type): string
    {
        return Carbon::parse($currentDate)->add($type === 'yearly' ? '1 year' : '1 month')->toDateString();
    }

    /**
     * Generate invoice number: INV-0001, INV-0002, etc.
     */
    public function generateInvoiceNumber(): string
    {
        $prefix = 'INV-';
        $last = Invoice::where('invoice_number', 'like', $prefix.'%')
            ->orderByRaw('CAST(SUBSTRING(invoice_number, '.(strlen($prefix) + 1).') AS UNSIGNED) DESC')
            ->value('invoice_number');

        if ($last) {
            $num = (int) substr($last, strlen($prefix)) + 1;
        } else {
            $num = 1;
        }

        return $prefix.str_pad($num, 4, '0', STR_PAD_LEFT);
    }

    public function generateInvoiceFromSubscription(Subscription $subscription): Invoice
    {
        $subscription->loadMissing('items.product', 'client');

        if ($subscription->items->isEmpty()) {
            throw new \Exception('Subscription has no items. Cannot generate invoice.');
        }

        return DB::transaction(function () use ($subscription) {
            $totalAmount = $subscription->items->sum('total_price');

            $invoice = Invoice::create([
                'client_id' => $subscription->client_id,
                'subscription_id' => $subscription->id,
                'invoice_number' => $this->generateInvoiceNumber(),
                'amount' => $totalAmount,
                'status' => InvoiceStatus::Pending->value,
                'issued_date' => now()->toDateString(),
                'due_date' => now()->addDays(30)->toDateString(),
            ]);

            foreach ($subscription->items as $subItem) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'product_id' => $subItem->product_id,
                    'quantity' => $subItem->quantity,
                    'price' => $subItem->unit_price,
                ]);
            }

            $invoice->subscriptions()->attach($subscription->id, [
                'invoice_type' => 'renewal',
                'period_start' => $subscription->start_date->toDateString(),
                'period_end' => $subscription->end_date->toDateString(),
            ]);

            $this->logActivity($invoice, 'created', 'Invoice generated for subscription');

            return $invoice->fresh('items.product', 'subscriptions');
        });
    }

    /**
     * Record a payment and auto-update invoice + subscription statuses.
     */
    public function recordPayment(Invoice $invoice, array $data): Payment
    {
        return DB::transaction(function () use ($invoice, $data) {
            $payment = $invoice->payments()->create([
                'amount' => $data['amount'],
                'payment_method' => $data['payment_method'] ?? null,
                'payment_date' => $data['payment_date'] ?? now()->toDateString(),
                'status' => PaymentStatus::Pending->value,
                'notes' => $data['notes'] ?? null,
                'transaction_id' => $data['transaction_id'] ?? null,
            ]);

            PaymentHistory::create([
                'payment_id' => $payment->id,
                'status' => $payment->status->value,
                'changed_at' => now(),
            ]);

            $this->logActivity($payment, 'created', 'Payment recorded');

            $totalPaid = $invoice->payments()->where('status', 'confirmed')->sum('amount') + (float) $data['amount'];

            if ($totalPaid >= (float) $invoice->amount) {
                $payment->update(['status' => PaymentStatus::Confirmed->value]);

                $this->markInvoicePaid($invoice);
                $this->logActivity($payment, 'updated', 'Payment confirmed - full amount covered');

                if ($invoice->subscription) {
                    $invoice->subscription->update(['payment_status' => 'paid']);
                    $this->syncSubscriptionStatus($invoice->subscription);
                    $this->logActivity($invoice->subscription, 'updated', 'Subscription activated after payment');
                }
            }

            return $payment->fresh('invoice.client');
        });
    }

    /**
     * Mark invoice as paid and update related records.
     */
    public function markInvoicePaid(Invoice $invoice): Invoice
    {
        $invoice->status = InvoiceStatus::Paid->value;
        $invoice->save();

        if ($invoice->subscription) {
            $invoice->subscription->update(['payment_status' => 'paid']);
            $this->syncSubscriptionStatus($invoice->subscription);
        }

        $this->logActivity($invoice, 'updated', 'Invoice marked as paid');

        return $invoice->fresh();
    }

    public function renewSubscription(Subscription $subscription): Invoice
    {
        return DB::transaction(function () use ($subscription) {
            $dates = $this->calculateDates(
                $subscription->end_date->toDateString(),
                $subscription->billing_cycle ?? $subscription->type ?? 'monthly'
            );

            $invoice = $this->generateInvoiceFromSubscription($subscription);

            $subscription->update([
                'start_date' => $subscription->end_date,
                'end_date' => $dates['end_date'],
                'renewal_date' => $dates['renewal_date'],
                'next_invoice_date' => $dates['end_date'],
                'status' => 'active',
            ]);

            $this->logActivity($subscription, 'renewed', "Subscription renewed, new end date: {$dates['end_date']}");

            return $invoice->fresh('items.product', 'subscriptions');
        });
    }

    /**
     * Refresh invoice status based on payments and due date.
     */
    public function refreshInvoiceStatus(Invoice $invoice): Invoice
    {
        $invoice->load('payments');
        $totalPaid = $invoice->payments->where('status', 'confirmed')->sum('amount');

        if ($totalPaid >= (float) $invoice->amount) {
            $invoice->status = InvoiceStatus::Paid->value;
        } elseif ($invoice->status !== InvoiceStatus::Cancelled->value
            && $invoice->due_date
            && Carbon::parse($invoice->due_date)->isPast()) {
            $invoice->status = InvoiceStatus::Overdue->value;
        } elseif ($invoice->status === InvoiceStatus::Paid->value) {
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

    public function createInvoiceFromData(array $data): Invoice
    {
        return DB::transaction(function () use ($data) {
            $invoice = Invoice::create([
                'client_id' => $data['client_id'],
                'subscription_id' => $data['subscription_id'] ?? null,
                'invoice_number' => $this->generateInvoiceNumber(),
                'amount' => $data['amount'],
                'status' => $data['status'],
                'issued_date' => $data['issued_date'] ?? now()->toDateString(),
                'due_date' => $data['due_date'],
            ]);

            foreach ($data['items'] as $item) {
                $this->createInvoiceItem($invoice, $item['product_id'], $item['quantity'], $item['price']);
            }

            return $invoice->fresh('client', 'subscription', 'items.product', 'payments');
        });
    }

    /**
     * Log activity for any billable event.
     */
    public function logActivity($subject, string $event, string $description = ''): ActivityLog
    {
        return ActivityLog::create([
            'subject_type' => get_class($subject),
            'subject_id' => $subject->id,
            'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
            'causer_id' => auth()->id(),
            'event' => $event,
            'properties' => ['description' => $description],
        ]);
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
            'quantity' => $quantity,
            'price' => $price,
        ]);
    }
}
