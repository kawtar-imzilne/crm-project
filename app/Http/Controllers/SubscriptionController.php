<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use App\Models\SubscriptionItem;
use App\Models\Product;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Database\Eloquent\Builder;

/**
 * Controller pour gérer les abonnements et leurs items
 * Supporte les opérations CRUD sur abonnements et items
 * Gère également la génération de factures
 */
class SubscriptionController extends Controller
{
    /**
     * GET /subscriptions
     * Liste tous les abonnements avec pagination et filtrage
     */
    public function index(Request $request)
    {
        $query = Subscription::query()
            ->with(['client', 'items.product'])
            ->orderBy('created_at', 'desc');

        // Filtres optionnels
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->has('search')) {
            $search = '%' . $request->search . '%';
            $query->whereHas('client', function (Builder $q) use ($search) {
                $q->where('name', 'like', $search);
            });
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $subscriptions = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $subscriptions->items(),
            'pagination' => [
                'total' => $subscriptions->total(),
                'per_page' => $subscriptions->perPage(),
                'current_page' => $subscriptions->currentPage(),
                'last_page' => $subscriptions->lastPage(),
            ],
        ]);
    }

    /**
     * GET /subscriptions/:id
     * Récupérer un abonnement avec tous les détails
     */
    public function show($id)
    {
        $subscription = Subscription::with(['client', 'items.product', 'invoices'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $subscription,
        ]);
    }

    /**
     * POST /subscriptions
     * Créer un nouvel abonnement avec items
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'items' => 'required|array|min:1|max:100',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
            'items.*.tax_rate' => 'nullable|numeric|min:0|max:100',
            'items.*.metadata' => 'nullable|array',
            'type' => 'required|in:monthly,yearly',
            'billing_cycle' => 'nullable|in:monthly,yearly',
            'status' => 'nullable|in:active,pending,expired,cancelled',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'auto_renew' => 'nullable|boolean',
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            // Créer l'abonnement dans une transaction
            $subscription = \DB::transaction(function () use ($validated) {
                $subscription = Subscription::create([
                    'client_id' => $validated['client_id'],
                    'type' => $validated['type'],
                    'billing_cycle' => $validated['billing_cycle'] ?? $validated['type'],
                    'status' => $validated['status'] ?? 'active',
                    'start_date' => $validated['start_date'],
                    'end_date' => $validated['end_date'],
                    'next_invoice_date' => now()->addMonth()->toDateString(),
                    'auto_renew' => $validated['auto_renew'] ?? true,
                    'notes' => $validated['notes'] ?? null,
                    'currency' => 'EUR',
                ]);

                // Ajouter les items
                foreach ($validated['items'] as $itemData) {
                    $product = Product::find($itemData['product_id']);
                    
                    $item = new SubscriptionItem([
                        'product_id' => $itemData['product_id'],
                        'quantity' => $itemData['quantity'],
                        'unit_price' => $itemData['unit_price'],
                        'discount' => $itemData['discount'] ?? 0,
                        'tax_rate' => $itemData['tax_rate'] ?? 0,
                        'metadata' => $itemData['metadata'] ?? [],
                    ]);

                    // Snapshot du produit
                    $item->snapshotProduct($product)->recalculateTotal();
                    
                    $subscription->items()->save($item);
                }

                return $subscription;
            });

            return response()->json([
                'success' => true,
                'message' => 'Abonnement créé avec succès',
                'data' => $subscription->load(['client', 'items.product']),
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'abonnement',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT /subscriptions/:id
     * Mettre à jour un abonnement
     */
    public function update(Request $request, $id)
    {
        $subscription = Subscription::findOrFail($id);

        $validated = $request->validate([
            'items' => 'nullable|array|min:1|max:100',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
            'items.*.tax_rate' => 'nullable|numeric|min:0|max:100',
            'items.*.metadata' => 'nullable|array',
            'type' => 'nullable|in:monthly,yearly',
            'status' => 'nullable|in:active,pending,expired,cancelled',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'auto_renew' => 'nullable|boolean',
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            $subscription = \DB::transaction(function () use ($subscription, $validated) {
                // Mettre à jour les champs
                if (isset($validated['type'])) $subscription->type = $validated['type'];
                if (isset($validated['status'])) $subscription->status = $validated['status'];
                if (isset($validated['start_date'])) $subscription->start_date = $validated['start_date'];
                if (isset($validated['end_date'])) $subscription->end_date = $validated['end_date'];
                if (isset($validated['auto_renew'])) $subscription->auto_renew = $validated['auto_renew'];
                if (isset($validated['notes'])) $subscription->notes = $validated['notes'];
                
                $subscription->save();

                // Si items fourni, remplacer complètement
                if (isset($validated['items'])) {
                    $subscription->items()->delete();

                    foreach ($validated['items'] as $itemData) {
                        $product = Product::find($itemData['product_id']);
                        
                        $item = new SubscriptionItem([
                            'product_id' => $itemData['product_id'],
                            'quantity' => $itemData['quantity'],
                            'unit_price' => $itemData['unit_price'],
                            'discount' => $itemData['discount'] ?? 0,
                            'tax_rate' => $itemData['tax_rate'] ?? 0,
                            'metadata' => $itemData['metadata'] ?? [],
                        ]);

                        $item->snapshotProduct($product)->recalculateTotal();
                        $subscription->items()->save($item);
                    }
                }

                return $subscription;
            });

            return response()->json([
                'success' => true,
                'message' => 'Abonnement mis à jour avec succès',
                'data' => $subscription->load(['client', 'items.product']),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * DELETE /subscriptions/:id
     * Supprimer un abonnement
     */
    public function destroy($id)
    {
        $subscription = Subscription::findOrFail($id);

        try {
            $subscription->delete();

            return response()->json([
                'success' => true,
                'message' => 'Abonnement supprimé avec succès',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    // ============ Items Management ============

    /**
     * GET /subscriptions/:subscriptionId/items
     * Récupérer les items d'un abonnement
     */
    public function getItems($subscriptionId)
    {
        $subscription = Subscription::findOrFail($subscriptionId);
        $items = $subscription->items()->with('product')->get();

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    /**
     * POST /subscriptions/:subscriptionId/items
     * Ajouter un item à un abonnement
     */
    public function addItem(Request $request, $subscriptionId)
    {
        $subscription = Subscription::findOrFail($subscriptionId);

        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
            'unit_price' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'tax_rate' => 'nullable|numeric|min:0|max:100',
            'metadata' => 'nullable|array',
        ]);

        try {
            $product = Product::find($validated['product_id']);
            
            $item = new SubscriptionItem([
                'product_id' => $validated['product_id'],
                'quantity' => $validated['quantity'],
                'unit_price' => $validated['unit_price'],
                'discount' => $validated['discount'] ?? 0,
                'tax_rate' => $validated['tax_rate'] ?? 0,
                'metadata' => $validated['metadata'] ?? [],
            ]);

            $item->snapshotProduct($product)->recalculateTotal();
            $subscription->items()->save($item);

            return response()->json([
                'success' => true,
                'message' => 'Item ajouté avec succès',
                'data' => $item,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout de l\'item',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT /subscriptions/:subscriptionId/items/:itemId
     * Mettre à jour un item
     */
    public function updateItem(Request $request, $subscriptionId, $itemId)
    {
        $subscription = Subscription::findOrFail($subscriptionId);
        $item = SubscriptionItem::where('subscription_id', $subscriptionId)
            ->findOrFail($itemId);

        $validated = $request->validate([
            'quantity' => 'nullable|integer|min:1',
            'unit_price' => 'nullable|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'tax_rate' => 'nullable|numeric|min:0|max:100',
            'metadata' => 'nullable|array',
        ]);

        try {
            if (isset($validated['quantity'])) $item->quantity = $validated['quantity'];
            if (isset($validated['unit_price'])) $item->unit_price = $validated['unit_price'];
            if (isset($validated['discount'])) $item->discount = $validated['discount'];
            if (isset($validated['tax_rate'])) $item->tax_rate = $validated['tax_rate'];
            if (isset($validated['metadata'])) $item->metadata = $validated['metadata'];

            $item->recalculateTotal()->save();

            return response()->json([
                'success' => true,
                'message' => 'Item mis à jour avec succès',
                'data' => $item,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * DELETE /subscriptions/:subscriptionId/items/:itemId
     * Supprimer un item
     */
    public function removeItem($subscriptionId, $itemId)
    {
        $subscription = Subscription::findOrFail($subscriptionId);
        $item = SubscriptionItem::where('subscription_id', $subscriptionId)
            ->findOrFail($itemId);

        try {
            $item->delete();

            return response()->json([
                'success' => true,
                'message' => 'Item supprimé avec succès',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    // ============ Invoice Generation ============

    /**
     * POST /subscriptions/:id/generate-invoice
     * Générer une facture pour cet abonnement
     */
    public function generateInvoice(Request $request, $id)
    {
        $subscription = Subscription::with('items.product', 'client')
            ->findOrFail($id);

        try {
            $invoice = \DB::transaction(function () use ($subscription) {
                // Récupérer le service de facturation
                $billingService = app('App\Services\BillingService');
                
                // Générer la facture
                return $billingService->generateInvoiceFromSubscription($subscription);
            });

            return response()->json([
                'success' => true,
                'message' => 'Facture générée avec succès',
                'data' => $invoice,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la génération de la facture',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /subscriptions/:id/cancel
     * Annuler un abonnement
     */
    public function cancel(Request $request, $id)
    {
        $subscription = Subscription::findOrFail($id);

        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        try {
            $subscription->cancel($validated['reason'] ?? null);

            return response()->json([
                'success' => true,
                'message' => 'Abonnement annulé avec succès',
                'data' => $subscription,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'annulation',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
