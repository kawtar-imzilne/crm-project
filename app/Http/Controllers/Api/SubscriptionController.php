<?php

namespace App\Http\Controllers\Api;

use App\Enums\SubscriptionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubscriptionRequest;
use App\Http\Requests\UpdateSubscriptionRequest;
use App\Http\Resources\InvoiceResource;
use App\Http\Resources\SubscriptionResource;
use App\Models\Invoice;
use App\Models\Subscription;
use App\Models\SubscriptionHistory;
use App\Services\BillingService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubscriptionController extends Controller
{
    public function __construct(
        protected BillingService $billingService,
        protected NotificationService $notifications,
    ) {
    }

    public function index(Request $request)
    {
        $query = Subscription::with(['client', 'product', 'invoices']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->filled('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('client', fn($q) => $q->where('name', 'like', "%{$search}%"))
                  ->orWhereHas('product', fn($q) => $q->where('name', 'like', "%{$search}%"));
            });
        }

        return SubscriptionResource::collection($query->latest()->paginate(10));
    }

    public function store(StoreSubscriptionRequest $request)
    {
        $data = $request->validated();
        $data['next_invoice_date'] = $this->billingService->calculateNextInvoiceDate($data['start_date'], $data['type']);

        $result = DB::transaction(function () use ($data) {
            $subscription = Subscription::create($data);
            $invoice = $this->billingService->createInvoiceForSubscription($subscription);

            SubscriptionHistory::create([
                'subscription_id' => $subscription->id,
                'old_status'      => 'new',
                'new_status'      => $subscription->status,
                'changed_at'      => now(),
            ]);

            return compact('subscription', 'invoice');
        });

        $subscription = $result['subscription'];
        $invoice = $result['invoice'];

        $this->notifications->sendUnique(
            auth()->id(),
            'Nouvelle facture générée',
            "Nouvelle facture #{$invoice->id} générée pour {$subscription->product->name}.",
            'invoice_generated',
            Invoice::class,
            $invoice->id,
            ['subscription_id' => $subscription->id],
        );

        return response()->json([
            'subscription' => new SubscriptionResource($subscription->load(['client', 'product', 'invoices'])),
            'invoice' => new InvoiceResource($invoice->load(['client', 'subscription', 'items.product', 'payments'])),
        ], 201);
    }

    public function show(Subscription $subscription)
    {
        return new SubscriptionResource($subscription->load(['client', 'product', 'invoices']));
    }

    public function update(UpdateSubscriptionRequest $request, Subscription $subscription)
    {
        $data = $request->validated();
        $oldStatus = $subscription->status;

        if (in_array($data['status'], [SubscriptionStatus::Cancelled->value, SubscriptionStatus::Expired->value], true)) {
            $data['next_invoice_date'] = null;
        } else {
            $data['next_invoice_date'] = $this->billingService->calculateNextInvoiceDate($data['start_date'], $data['type']);
        }

        $subscription->update($data);

        if ($oldStatus !== $subscription->status) {
            SubscriptionHistory::create([
                'subscription_id' => $subscription->id,
                'old_status'      => $oldStatus,
                'new_status'      => $subscription->status,
                'changed_at'      => now(),
            ]);
        }

        return new SubscriptionResource($subscription->load(['client', 'product', 'invoices']));
    }

    public function destroy(Subscription $subscription)
    {
        $subscription->delete();

        return response()->json(null, 204);
    }
}
