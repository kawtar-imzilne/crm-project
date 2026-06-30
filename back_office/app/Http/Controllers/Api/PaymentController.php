<?php

namespace App\Http\Controllers\Api;

use App\Enums\PaymentStatus;
use App\Exports\PaymentsExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentHistory;
use App\Services\BillingService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;

class PaymentController extends Controller
{
    public function __construct(
        protected BillingService $billingService,
        protected NotificationService $notifications,
    ) {}

    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Payment::with(['invoice.client', 'client']);

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        if ($request->filled('invoice_id')) {
            $query->where('invoice_id', $request->invoice_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('payment_number', 'like', "%{$search}%")
                    ->orWhereHas('invoice.client', fn ($q) => $q->where('name', 'like', "%{$search}%"));
            });
        }

        if ($request->boolean('export')) {
            $payments = $query->get();

            return Excel::download(new PaymentsExport($payments->toArray()), 'payments.xlsx');
        }

        $perPage = $request->input('per_page', 20);

        return PaymentResource::collection($query->latest()->paginate($perPage));
    }

    public function store(StorePaymentRequest $request, $invoiceId)
    {
        $invoice = Invoice::with('client')->findOrFail($invoiceId);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $payment = $this->billingService->recordPayment($invoice, $request->validated());

        $this->notifications->send(
            auth()->id(),
            'Payment Recorded',
            "Payment {$payment->payment_number} of {$payment->amount} recorded for invoice {$invoice->invoice_number}.",
            'payment_recorded',
            Payment::class,
            $payment->id,
            ['invoice_id' => $invoice->id],
        );

        return new PaymentResource($payment->load('invoice.client', 'activityLogs.causer'));
    }

    public function show($id)
    {
        $payment = Payment::with(['invoice.client', 'client', 'activityLogs.causer'])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $payment->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return new PaymentResource($payment);
    }

    public function updateStatus(Request $request, $id)
    {
        $payment = Payment::with('invoice.client', 'invoice.subscription')->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $payment->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $invoice = $payment->invoice;

        $request->validate([
            'status' => ['required', 'string', 'in:confirmed,failed,refunded'],
        ]);

        $newStatus = $request->status;
        $allowed = PaymentStatus::manualTransitions();

        $current = $payment->status->value;
        if (! isset($allowed[$current]) || ! in_array($newStatus, $allowed[$current], true)) {
            return response()->json([
                'error' => "Status transition not allowed: {$current} -> {$newStatus}",
            ], 422);
        }

        return DB::transaction(function () use ($payment, $newStatus) {
            $payment->update(['status' => $newStatus]);

            PaymentHistory::create([
                'payment_id' => $payment->id,
                'status' => $newStatus,
                'changed_at' => now(),
            ]);

            $this->billingService->logActivity($payment, 'status_changed', "Payment status changed to {$newStatus}");

            if ($newStatus === PaymentStatus::Confirmed->value) {
                $invoice = $payment->invoice;
                $this->billingService->markInvoicePaid($invoice);
                $this->billingService->logActivity($payment, 'updated', 'Payment confirmed - invoice and subscription updated');

                if ($invoice->subscription) {
                    $invoice->subscription->update(['payment_status' => 'paid']);
                    $this->billingService->syncSubscriptionStatus($invoice->subscription);
                }
            } elseif ($newStatus === PaymentStatus::Failed->value) {
                $invoice = $payment->invoice;
                if ($invoice->status === 'paid') {
                    $invoice->update(['status' => 'pending']);
                }
                if ($invoice->subscription) {
                    $invoice->subscription->update(['payment_status' => 'failed']);
                    $this->billingService->syncSubscriptionStatus($invoice->subscription);
                }
            }

            return new PaymentResource($payment->fresh(['invoice.client', 'invoice.subscription']));
        });
    }

    public function destroy($id)
    {
        $payment = Payment::with('invoice')->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $payment->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $invoice = $payment->invoice;
        $payment->delete();

        $this->billingService->refreshInvoiceStatus($invoice);

        return response()->json(null, 204);
    }
}
