<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\BillingService;
use App\Services\NotificationService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(
        protected BillingService $billingService,
        protected NotificationService $notifications,
    ) {
    }
    public function index(Request $request)
    {
        $query = Payment::with('invoice.client');

        if ($request->filled('invoice_id')) {
            $query->where('invoice_id', $request->invoice_id);
        }

        return PaymentResource::collection($query->latest()->paginate(20));
    }

    public function store(StorePaymentRequest $request, $invoiceId)
    {
        $invoice = Invoice::with('client')->findOrFail($invoiceId);
        $payment = $this->billingService->recordPayment($invoice, $request->validated());

        $this->notifications->send(
            auth()->id(),
            'Paiement enregistré',
            "Paiement de {$payment->amount} enregistré avec succès pour la facture #{$invoice->id}.",
            'payment_recorded',
            Invoice::class,
            $invoice->id,
            ['payment_id' => $payment->id],
        );

        return new PaymentResource($payment->load('invoice'));
    }

    public function show($id)
    {
        $payment = Payment::with('invoice.client')->findOrFail($id);

        return new PaymentResource($payment);
    }

    public function destroy($id)
    {
        $payment = Payment::with('invoice')->findOrFail($id);
        $invoice = $payment->invoice;
        $payment->delete();

        $this->billingService->refreshInvoiceStatus($invoice);

        return response()->json(null, 204);
    }
}