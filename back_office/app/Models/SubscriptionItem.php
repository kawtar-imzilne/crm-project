<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model pour les items (produits) d'un abonnement
 * Similaire à InvoiceItem, mais pour les abonnements
 *
 * Chaque subscription peut avoir plusieurs items
 * Chaque item représente un produit dans l'abonnement avec quantité et prix
 */
class SubscriptionItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'subscription_id',
        'product_id',
        'quantity',
        'unit_price',
        'discount',
        'tax_rate',
        'product_snapshot',
        'metadata',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'total_price' => 'decimal:2',
        'product_snapshot' => 'json',
        'metadata' => 'json',
    ];

    protected $appends = [
        'subtotal',
        'subtotal_after_discount',
        'computed_tax',
    ];

    // ============ Relationships ============

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    // ============ Accessors & Mutators ============

    /**
     * Sous-total avant remise et taxes
     */
    public function getSubtotalAttribute()
    {
        return ($this->quantity ?? 1) * ($this->unit_price ?? 0);
    }

    /**
     * Sous-total après remise
     */
    public function getSubtotalAfterDiscountAttribute()
    {
        return $this->subtotal - ($this->discount ?? 0);
    }

    /**
     * Montant des taxes
     */
    public function getComputedTaxAttribute()
    {
        return $this->subtotal_after_discount * (($this->tax_rate ?? 0) / 100);
    }

    // ============ Query Scopes ============

    /**
     * Filtrer par produit
     */
    public function scopeForProduct($query, $productId)
    {
        return $query->where('product_id', $productId);
    }

    /**
     * Filtrer par abonnement
     */
    public function scopeForSubscription($query, $subscriptionId)
    {
        return $query->where('subscription_id', $subscriptionId);
    }

    // ============ Methods ============

    /**
     * Recalculer le total (appelé après changement de quantité/prix)
     */
    public function recalculateTotal()
    {
        $subtotal = $this->quantity * $this->unit_price;
        $afterDiscount = $subtotal - ($this->discount ?? 0);
        $tax = $afterDiscount * (($this->tax_rate ?? 0) / 100);

        $this->total_price = $afterDiscount + $tax;

        return $this;
    }

    /**
     * Créer un snapshot du produit actuel
     */
    public function snapshotProduct(Product $product, ?string $currency = null)
    {
        $this->product_snapshot = [
            'id' => $product->id,
            'name' => $product->name,
            'sku' => $product->sku ?? null,
            'description' => $product->description ?? null,
            'price_at_subscription' => $product->price,
            'currency' => $currency ?? $this->subscription?->currency ?? config('app.currency', 'MAD'),
            'snapshot_date' => now()->toDateString(),
        ];

        return $this;
    }
}
