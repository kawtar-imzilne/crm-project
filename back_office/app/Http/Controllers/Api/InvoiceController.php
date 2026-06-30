<?php

namespace App\Http\Controllers\Api;

use App\Exports\InvoicesExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Services\BillingService;
use App\Services\InvoiceEmailService;
use App\Services\InvoicePdfService;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class InvoiceController extends Controller
{
    public function __construct(
        protected BillingService $billingService,
        protected InvoicePdfService $pdfService,
        protected InvoiceEmailService $emailService,
    ) {}

    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Invoice::with(['client', 'items.product', 'payments', 'subscription']);

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('client', fn ($q) => $q->where('name', 'like', "%{$search}%"));
            });
        }

        if ($request->boolean('export')) {
            $invoices = $query->get();

            return Excel::download(new InvoicesExport($invoices->toArray()), 'invoices.xlsx');
        }

        $perPage = $request->input('per_page', 10);
        $invoices = $query->latest()->paginate($perPage);

        return InvoiceResource::collection($invoices);
    }

    public function store(StoreInvoiceRequest $request)
    {
        $invoice = $this->billingService->createInvoiceFromData($request->validated());

        return new InvoiceResource($invoice);
    }

    public function show($id)
    {
        $invoice = Invoice::with([
            'client', 'items.product', 'payments', 'subscription',
            'activityLogs.causer',
        ])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return new InvoiceResource($invoice);
    }

    public function update(UpdateInvoiceRequest $request, $id)
    {
        $invoice = Invoice::findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $invoice->update($request->validated());

        return new InvoiceResource($invoice->load(['client', 'items.product', 'payments']));
    }

    public function destroy($id)
    {
        $invoice = Invoice::findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        if ($invoice->payments()->exists()) {
            return response()->json(['error' => 'Cannot delete invoice with payments.'], 422);
        }

        $invoice->delete();

        return response()->json(null, 204);
    }

    public function downloadPdf($id)
    {
        $invoice = Invoice::with(['client', 'items.product', 'payments', 'subscription'])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return $this->pdfService->generatePdf($invoice);
    }

    public function sendEmail(Request $request, $id)
    {
        $invoice = Invoice::with(['client', 'items.product', 'payments', 'subscription.product'])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $invoice->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $customerEmail = $invoice->client?->contact_email;

        if ($request->filled('email')) {
            $request->validate(['email' => 'email']);
            $customerEmail = $request->email;
        }

        if (empty($customerEmail)) {
            return response()->json([
                'error' => 'No customer email available',
                'requires_email' => true,
                'message' => 'Please provide an email address',
            ], 422);
        }

        $sent = $this->emailService->sendInvoice($invoice, $customerEmail);

        if ($sent) {
            if ($invoice->status === 'pending') {
                $invoice->update(['status' => 'sent']);
                $this->billingService->logActivity($invoice, 'email_sent', 'Invoice sent to '.$customerEmail);
            }

            return response()->json(['message' => 'Invoice sent successfully']);
        }

        return response()->json(['error' => 'Failed to send invoice'], 500);
    }

    public function checkOverdue(Request $request)
    {
        $user = auth()->user();
        $query = Invoice::where('due_date', '<', now())
            ->where('status', 'pending');

        if ($user->role !== 'admin') {
            $query->where('created_by', $user->id);
        }

        $overdueInvoices = $query->with('client')->get();

        return response()->json($overdueInvoices);
    }
}
