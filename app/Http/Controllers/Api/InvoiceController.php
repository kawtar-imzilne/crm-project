<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Services\BillingService;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function __construct(protected BillingService $billingService)
    {
    }

    /**
     * Liste des factures avec filtres (statut, client, recherche)
     */
    public function index(Request $request)
    {
        $query = Invoice::with(['client', 'items.product', 'payments']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('client', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        $invoices = $query->latest()->paginate(10);

        return InvoiceResource::collection($invoices);
    }

    /**
     * Créer une facture manuellement (si nécessaire)
     * Normalement, les factures sont générées automatiquement par l'abonnement.
     * On garde cette méthode pour l'administration exceptionnelle.
     */
    public function store(StoreInvoiceRequest $request)
    {
        $invoice = $this->billingService->createInvoiceFromData($request->validated());

        return new InvoiceResource($invoice);
    }

    /**
     * Détail d'une facture avec ses lignes et paiements
     */
    public function show($id)
    {
        $invoice = Invoice::with(['client', 'items.product', 'payments'])->findOrFail($id);

        return new InvoiceResource($invoice);
    }

    /**
     * Mettre à jour une facture (statut, dates, etc.)
     */
    public function update(UpdateInvoiceRequest $request, $id)
    {
        $invoice = Invoice::findOrFail($id);
        $invoice->update($request->validated());

        return new InvoiceResource($invoice->load(['client', 'items.product', 'payments']));
    }

    /**
     * Supprimer une facture (uniquement si aucun paiement n'est associé)
     */
    public function destroy($id)
    {
        $invoice = Invoice::findOrFail($id);

        if ($invoice->payments()->exists()) {
            return response()->json(['error' => 'Impossible de supprimer une facture qui a des paiements.'], 422);
        }

        $invoice->delete();

        return response()->json(null, 204);
    }

    /**
     * Check for overdue invoices (for testing late payments)
     */
    public function checkOverdue(Request $request)
    {
        $overdueInvoices = Invoice::where('due_date', '<', now())
            ->where('status', 'pending')
            ->with('client')
            ->get();

        return response()->json($overdueInvoices);
    }
}
