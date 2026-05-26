<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'product_id',
        'type',
        'billing_cycle',
        'start_date',
        'end_date',
        'next_invoice_date',
        'status',
        'auto_renew',
        'notes',
        'currency',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'next_invoice_date' => 'date',
        'type' => 'string',
        'status' => 'string',
        'auto_renew' => 'boolean',
        'currency' => 'string',
    ];

    protected $appends = [
        'total_amount',
        'remaining_days',
    ];

    // ============ Relationships ============

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Items (produits) de cet abonnement
     */
    public function items()
    {
        return $this->hasMany(SubscriptionItem::class);
    }

    /**
     * Factures liées à cet abonnement
     */
    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Relation many-to-many avec les factures via subscription_invoices
     */
    public function generatedInvoices()
    {
        return $this->belongsToMany(
            Invoice::class,
            'subscription_invoices',
            'subscription_id',
            'invoice_id'
        )->withPivot('invoice_type', 'period_start', 'period_end')->withTimestamps();
    }

    public function histories()
    {
        return $this->hasMany(SubscriptionHistory::class);
    }

    // ============ Accessors & Mutators ============

    /**
     * Montant total de l'abonnement (somme des items)
     */
    public function getTotalAmountAttribute()
    {
        return $this->items()->sum('total_price') ?? 0;
    }

    /**
     * Nombre de jours restants
     */
    public function getRemainingDaysAttribute()
    {
        $endDate = $this->end_date;
        if (!$endDate) return null;
        
        $now = now();
        if ($now > $endDate) return 0;
        
        return $now->diffInDays($endDate);
    }

    // ============ Query Scopes ============

    /**
     * Filtrer les abonnements actifs
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active')
                    ->where('end_date', '>', now());
    }

    /**
     * Filtrer les abonnements en attente de renouvellement
     */
    public function scopeDueForRenewal($query)
    {
        return $query->where('auto_renew', true)
                    ->where('next_invoice_date', '<=', now()->toDateString())
                    ->where('status', 'active');
    }

    // ============ Methods ============

    /**
     * Marquer l'abonnement comme expiré
     */
    public function markAsExpired()
    {
        $this->update(['status' => 'expired']);
        return $this;
    }

    /**
     * Annuler l'abonnement
     */
    public function cancel($reason = null)
    {
        $this->update(['status' => 'cancelled']);
        
        if ($reason) {
            $this->histories()->create([
                'action' => 'cancelled',
                'reason' => $reason,
            ]);
        }
        
        return $this;
    }

    /**
     * Calculer la prochaine date de facture
     */
    public function calculateNextInvoiceDate()
    {
        if (!$this->start_date) return null;
        
        $nextDate = clone $this->start_date;
        
        if ($this->billing_cycle === 'yearly' || $this->type === 'yearly') {
            $nextDate->addYear();
        } else {
            $nextDate->addMonth();
        }
        
        return $nextDate;
    }
}
