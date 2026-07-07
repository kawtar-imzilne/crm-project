<?php

namespace App\Services;

use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Quote;
use App\Models\Subscription;
use App\Models\SubscriptionItem;
use Illuminate\Support\Facades\DB;

class QuoteSubscriptionService
{
    public function convert(Quote $quote): array
    {
        return DB::transaction(function () use ($quote) {
            // 1. Create subscription
            $subscription = Subscription::create([
                'client_id' => $quote->client_id,
                'product_id' => $quote->items->first()?->product_id,
                'plan_name' => 'custom',
                'type' => 'monthly',
                'billing_cycle' => 'monthly',
                'start_date' => now(),
                'end_date' => now()->addMonth(),
                'status' => 'pending',
                'source' => 'quote',
                'origin' => 'quote',
                'auto_renew' => true,
                'currency' => $quote->currency,
                'discount' => $quote->discount,
                'tax' => $quote->tax,
                'total_amount' => $quote->amount,
                'payment_status' => 'pending',
                'created_by' => $quote->created_by,
            ]);

            // 2. Create subscription items from quote items
            foreach ($quote->items as $item) {
                SubscriptionItem::create([
                    'subscription_id' => $subscription->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'discount' => $item->discount,
                    'tax_rate' => $item->tax_rate,
                ]);
            }

            // 3. Create invoice
            $invoice = Invoice::create([
                'client_id' => $quote->client_id,
                'subscription_id' => $subscription->id,
                'amount' => $quote->amount,
                'currency' => $quote->currency ?? config('app.currency', 'MAD'),
                'status' => InvoiceStatus::Pending->value,
                'issued_date' => now()->toDateString(),
                'due_date' => now()->addDays(30)->toDateString(),
                'created_by' => $quote->created_by,
            ]);

            // 4. Create invoice items from quote items
            foreach ($quote->items as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'price' => $item->unit_price,
                ]);
            }

            return [
                'subscription' => $subscription,
                'invoice' => $invoice,
            ];
        });
    }
}
