<?php

namespace App\Http\Controllers\Api;

use App\Enums\SubscriptionStatus;
use App\Exports\SubscriptionsExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubscriptionRequest;
use App\Http\Requests\UpdateSubscriptionRequest;
use App\Http\Resources\InvoiceResource;
use App\Http\Resources\SubscriptionResource;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Subscription;
use App\Models\SubscriptionHistory;
use App\Models\SubscriptionItem;
use App\Services\BillingService;
use App\Services\NotificationService;
use App\Services\SubscriptionStatusService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;

class SubscriptionController extends Controller
{
    public function __construct(
        protected BillingService $billingService,
        protected NotificationService $notifications,
        protected SubscriptionStatusService $statusService,
    ) {}

    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Subscription::with(['client', 'product', 'invoices']);

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->filled('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->filled('billing_cycle')) {
            $query->where('billing_cycle', $request->billing_cycle);
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('subscription_number', 'like', "%{$search}%")
                    ->orWhereHas('client', fn ($q) => $q->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('product', fn ($q) => $q->where('name', 'like', "%{$search}%"));
            });
        }

        if ($request->boolean('export')) {
            $subs = $query->get();

            return Excel::download(new SubscriptionsExport($subs->toArray()), 'subscriptions.xlsx');
        }

        $perPage = $request->input('per_page', 10);

        return SubscriptionResource::collection($query->latest()->paginate($perPage));
    }

    public function store(StoreSubscriptionRequest $request)
    {
        $data = $request->validated();

        if (empty($data['client_id']) && (!empty($data['new_client_name']) || !empty($data['new_client_company']))) {
            $client = Client::create([
                'contact_name' => $data['new_client_name'] ?? null,
                'name'         => $data['new_client_company'] ?? $data['new_client_name'],
                'contact_email'=> $data['new_client_email'] ?? null,
                'contact_phone'=> $data['new_client_phone'] ?? null,
            ]);
            $data['client_id'] = $client->id;
        }

        unset($data['new_client_name'], $data['new_client_company'], $data['new_client_email'], $data['new_client_phone']);

        $user = auth()->user();
        if ($user->role !== 'admin' && !empty($data['client_id'])) {
            $client = Client::findOrFail($data['client_id']);
            if ($client->created_by !== $user->id) {
                abort(403, 'Unauthorized');
            }
        }

        $dates = $this->billingService->calculateDates($data['start_date'], $data['billing_cycle'] ?? $data['type']);
        $data['renewal_date'] = $dates['renewal_date'];
        $data['end_date'] = $dates['end_date'];
        $data['next_invoice_date'] = $dates['end_date'];

        $result = DB::transaction(function () use ($data) {
            $subscription = Subscription::create($data);

            $product = Product::findOrFail($data['product_id']);
            SubscriptionItem::create([
                'subscription_id' => $subscription->id,
                'product_id' => $product->id,
                'quantity' => 1,
                'unit_price' => $product->price,
            ]);

            $invoice = $this->billingService->generateInvoiceFromSubscription($subscription);

            SubscriptionHistory::create([
                'subscription_id' => $subscription->id,
                'old_status' => 'new',
                'new_status' => $subscription->status,
                'changed_at' => now(),
            ]);

            $this->billingService->logActivity($subscription, 'created', 'Subscription created with invoice');

            return compact('subscription', 'invoice');
        });

        $subscription = $result['subscription'];
        $invoice = $result['invoice'];

        $this->notifications->send(
            auth()->id(),
            'New Invoice Generated',
            "Invoice {$invoice->invoice_number} generated for {$subscription->subscription_number}.",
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
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return new SubscriptionResource($subscription->load([
            'client', 'product', 'plan', 'invoices', 'histories',
        ]));
    }

    public function update(UpdateSubscriptionRequest $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $data = $request->validated();
        $oldStatus = $subscription->status;

        if (! empty($data['start_date']) || ! empty($data['billing_cycle']) || ! empty($data['type'])) {
            $startDate = $data['start_date'] ?? $subscription->start_date;
            $billingCycle = $data['billing_cycle'] ?? $data['type'] ?? $subscription->billing_cycle ?? $subscription->type;
            $dates = $this->billingService->calculateDates($startDate, $billingCycle);
            $data['renewal_date'] = $dates['renewal_date'];
            $data['end_date'] = $dates['end_date'];
            $data['next_invoice_date'] = $dates['end_date'];
        }

        if (in_array($data['status'] ?? '', [SubscriptionStatus::Cancelled->value, SubscriptionStatus::Expired->value], true)) {
            $data['next_invoice_date'] = null;
        }

        $subscription->update($data);

        $this->billingService->syncSubscriptionStatus($subscription);

        if ($oldStatus !== $subscription->status) {
            SubscriptionHistory::create([
                'subscription_id' => $subscription->id,
                'old_status' => $oldStatus,
                'new_status' => $subscription->status,
                'changed_at' => now(),
            ]);
            $this->billingService->logActivity($subscription, 'status_changed', "Status changed from {$oldStatus} to {$subscription->status}");
        }

        return new SubscriptionResource($subscription->load(['client', 'product', 'invoices']));
    }

    public function destroy(Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $subscription->delete();

        return response()->json(null, 204);
    }

    public function generateInvoice(Request $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $invoice = $this->billingService->generateInvoiceFromSubscription($subscription);

        return response()->json([
            'invoice' => new InvoiceResource($invoice->load(['client', 'subscription', 'items.product', 'payments'])),
        ]);
    }

    public function cancel(Request $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $this->statusService->transition($subscription, SubscriptionStatus::Cancelled->value, $request->reason);

        $this->billingService->logActivity($subscription, 'cancelled', $request->reason ?? 'Subscription cancelled manually');

        return new SubscriptionResource($subscription->load(['client', 'product', 'plan', 'invoices']));
    }

    public function suspend(Request $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $this->statusService->transition($subscription, SubscriptionStatus::Suspended->value, $request->reason);

        $this->billingService->logActivity($subscription, 'suspended', $request->reason ?? 'Subscription suspended');

        return new SubscriptionResource($subscription->load(['client', 'product', 'plan', 'invoices']));
    }

    public function resume(Request $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $this->statusService->transition($subscription, SubscriptionStatus::Active->value, $request->reason);

        $this->billingService->logActivity($subscription, 'resumed', $request->reason ?? 'Subscription resumed');

        return new SubscriptionResource($subscription->load(['client', 'product', 'plan', 'invoices']));
    }

    public function renew(Request $request, Subscription $subscription)
    {
        $user = auth()->user();
        if ($user->role !== 'admin' && $subscription->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        if ($subscription->status === SubscriptionStatus::Cancelled->value) {
            return response()->json(['error' => 'Cannot renew a cancelled subscription.'], 422);
        }

        $invoice = $this->billingService->renewSubscription($subscription);

        return response()->json([
            'subscription' => new SubscriptionResource($subscription->fresh()->load(['client', 'product', 'plan', 'invoices'])),
            'invoice' => new InvoiceResource($invoice),
        ]);
    }
}
