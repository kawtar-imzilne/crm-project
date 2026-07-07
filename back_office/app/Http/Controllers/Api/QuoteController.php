<?php

namespace App\Http\Controllers\Api;

use App\Enums\QuoteStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreQuoteRequest;
use App\Http\Requests\UpdateQuoteRequest;
use App\Http\Resources\QuoteResource;
use App\Http\Resources\InvoiceResource;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\Quote;
use App\Models\QuoteItem;
use App\Services\BillingService;
use App\Services\QuoteEmailService;
use App\Services\QuotePdfService;
use App\Services\QuoteSubscriptionService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class QuoteController extends Controller
{
    public function __construct(
        protected QuotePdfService $pdfService,
        protected QuoteEmailService $emailService,
        protected QuoteSubscriptionService $conversionService,
        protected BillingService $billingService,
    ) {}

    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Quote::with(['client', 'items.product', 'creator']);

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
                $q->where('quote_number', 'like', "%{$search}%")
                    ->orWhere('quote_number', 'like', "%DEVIS N°{$search}%")
                    ->orWhereHas('client', fn ($q) => $q->where('name', 'like', "%{$search}%"));
            });
        }

        $perPage = $request->input('per_page', 20);
        $quotes = $query->latest()->paginate($perPage);

        return QuoteResource::collection($quotes);
    }

    public function store(StoreQuoteRequest $request)
    {
        $data = $request->validated();

        $maxAttempts = 5;
        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            try {
                $quote = DB::transaction(function () use ($data) {
                    $quote = Quote::create([
                        'client_id' => $data['client_id'],
                        'status' => $data['status'] ?? QuoteStatus::Draft->value,
                        'issue_date' => $data['issue_date'] ?? now()->toDateString(),
                        'validity_date' => $data['validity_date'] ?? now()->addDays(30)->toDateString(),
                        'expiry_date' => $data['expiry_date'] ?? now()->addDays(30)->toDateString(),
                        'currency' => $data['currency'] ?? 'MAD',
                        'discount' => $data['discount'] ?? 0,
                        'tax' => $data['tax'] ?? 0,
                        'notes' => $data['notes'] ?? null,
                        'terms' => $data['terms'] ?? null,
                    ]);

                    if (!empty($data['items'])) {
                        foreach ($data['items'] as $item) {
                            QuoteItem::create([
                                'quote_id' => $quote->id,
                                'product_id' => $item['product_id'],
                                'quantity' => $item['quantity'],
                                'unit_price' => $item['unit_price'],
                                'discount' => $item['discount'] ?? 0,
                                'tax_rate' => $item['tax_rate'] ?? 0,
                            ]);
                        }
                    }

                    $this->recalculateQuote($quote);

                    ActivityLog::create([
                        'subject_type' => Quote::class,
                        'subject_id' => $quote->id,
                        'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
                        'causer_id' => auth()->id(),
                        'event' => 'created',
                        'properties' => ['description' => 'Devis créé'],
                    ]);

                    return $quote;
                });

                return new QuoteResource($quote->load(['client', 'items.product']));
            } catch (UniqueConstraintViolationException $e) {
                if ($attempt >= $maxAttempts - 1) {
                    throw new ConflictHttpException('Impossible de générer un numéro de devis unique. Veuillez réessayer.');
                }
            }
        }
    }

    public function show($id)
    {
        $quote = Quote::with([
            'client',
            'items.product',
            'creator',
            'activityLogs.causer',
        ])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $quote->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return new QuoteResource($quote);
    }

    public function update(UpdateQuoteRequest $request, $id)
    {
        $quote = Quote::findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $quote->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $data = $request->validated();

        $quote->update(collect($data)->except('items')->toArray());

        // Sync items if provided
        if (isset($data['items'])) {
            $quote->items()->delete();
            foreach ($data['items'] as $item) {
                QuoteItem::create([
                    'quote_id' => $quote->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount' => $item['discount'] ?? 0,
                    'tax_rate' => $item['tax_rate'] ?? 0,
                ]);
            }
        }

        $this->recalculateQuote($quote);

        return new QuoteResource($quote->load(['client', 'items.product']));
    }

    public function destroy($id)
    {
        $quote = Quote::findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $quote->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $quote->delete();

        return response()->json(null, 204);
    }

    public function downloadPdf($id)
    {
        $quote = Quote::with(['client', 'items.product'])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $quote->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        return $this->pdfService->generatePdf($quote);
    }

    public function sendEmail(Request $request, $id)
    {
        $quote = Quote::with(['client', 'items.product'])->findOrFail($id);

        $user = auth()->user();
        if ($user->role !== 'admin' && $quote->created_by !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $customerEmail = $quote->client?->contact_email;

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

        $sent = $this->emailService->sendQuote($quote, $customerEmail);

        if ($sent) {
            // Update status to sent
            if ($quote->status === QuoteStatus::Draft->value) {
                $quote->update(['status' => QuoteStatus::Sent->value]);
            }

            // Log activity
            ActivityLog::create([
                'subject_type' => Quote::class,
                'subject_id' => $quote->id,
                'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
                'causer_id' => auth()->id(),
                'event' => 'email_sent',
                'properties' => [
                    'recipient' => $customerEmail,
                    'description' => 'Devis envoyé par email à ' . $customerEmail,
                ],
            ]);

            return response()->json(['message' => 'Quote sent successfully']);
        }

        return response()->json(['error' => 'Failed to send quote'], 500);
    }

    public function markAccepted($id)
    {
        $quote = Quote::with(['client', 'items.product'])->findOrFail($id);

        $quote->update(['status' => QuoteStatus::Accepted->value]);

        ActivityLog::create([
            'subject_type' => Quote::class,
            'subject_id' => $quote->id,
            'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
            'causer_id' => auth()->id(),
            'event' => 'status_changed',
            'properties' => [
                'description' => 'Devis marqué comme accepté',
            ],
        ]);

        return new QuoteResource($quote);
    }

    public function markRejected($id)
    {
        $quote = Quote::with(['client', 'items.product'])->findOrFail($id);

        $quote->update(['status' => QuoteStatus::Rejected->value]);

        ActivityLog::create([
            'subject_type' => Quote::class,
            'subject_id' => $quote->id,
            'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
            'causer_id' => auth()->id(),
            'event' => 'status_changed',
            'properties' => [
                'description' => 'Devis marqué comme refusé',
            ],
        ]);

        return new QuoteResource($quote);
    }

    public function convertToSubscription($id)
    {
        $quote = Quote::with(['client', 'items.product'])->findOrFail($id);

        if ($quote->status !== QuoteStatus::Accepted->value) {
            return response()->json([
                'error' => 'Seuls les devis acceptés peuvent être convertis en abonnement',
            ], 422);
        }

        try {
            $result = $this->conversionService->convert($quote);

            $quote->update(['status' => QuoteStatus::Converted->value]);

            return response()->json([
                'message' => 'Devis converti en abonnement avec succès',
                'subscription' => $result['subscription'],
                'invoice' => $result['invoice'],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Erreur lors de la conversion: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function convertToInvoice($id)
    {
        $quote = Quote::with(['items.product', 'client'])->findOrFail($id);

        $data = [
            'client_id' => $quote->client_id,
            'currency' => $quote->currency ?? config('app.currency', 'MAD'),
            'status' => \App\Enums\InvoiceStatus::Draft->value,
            'issued_date' => now()->toDateString(),
            'due_date' => now()->addDays(30)->toDateString(),
            'amount' => $quote->amount,
            'items' => $quote->items->map(fn ($item) => [
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'price' => $item->unit_price,
            ])->toArray(),
        ];

        $invoice = $this->billingService->createInvoiceFromData($data);

        $quote->update(['status' => QuoteStatus::Converted->value]);

        ActivityLog::create([
            'subject_type' => Quote::class,
            'subject_id' => $quote->id,
            'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
            'causer_id' => auth()->id(),
            'event' => 'status_changed',
            'properties' => [
                'description' => 'Devis converti en facture',
            ],
        ]);

        return response()->json([
            'message' => 'Facture créée avec succès',
            'invoice' => new InvoiceResource($invoice),
        ]);
    }

    private function recalculateQuote(Quote $quote): void
    {
        $subtotal = $quote->items->sum(fn ($item) => $item->quantity * $item->unit_price);
        $discountAmount = (float) $quote->discount;
        $taxAmount = (float) $quote->tax;
        $total = $subtotal - $discountAmount + $taxAmount;

        $quote->update(['amount' => $total]);
    }
}
