<?php

namespace App\Models;

use App\Enums\QuoteStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Quote extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'quote_number',
        'amount',
        'discount',
        'tax',
        'status',
        'currency',
        'issue_date',
        'validity_date',
        'expiry_date',
        'notes',
        'terms',
        'created_by',
    ];

    protected $casts = [
        'client_id' => 'integer',
        'amount' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax' => 'decimal:2',
        'status' => 'string',
        'issue_date' => 'date',
        'validity_date' => 'date',
        'expiry_date' => 'date',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($quote) {
            if (empty($quote->created_by)) {
                $quote->created_by = auth()->id();
            }
            if (empty($quote->quote_number)) {
                $quote->quote_number = static::generateQuoteNumber();
            }
        });
    }

    private static function generateQuoteNumber(): string
    {
        $last = static::where('quote_number', 'like', 'DEVIS N°%')
            ->orderByRaw("LENGTH(quote_number) DESC, CAST(SUBSTRING(quote_number, 9) AS UNSIGNED) DESC")
            ->value('quote_number');

        $num = $last ? (int) substr($last, 9) + 1 : 1;

        return 'DEVIS N°' . $num;
    }

    // Relationships
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function items()
    {
        return $this->hasMany(QuoteItem::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }

    // Computed attributes
    public function getSubtotalAttribute(): float
    {
        if ($this->relationLoaded('items')) {
            return (float) $this->items->sum(fn ($item) => $item->quantity * $item->unit_price);
        }
        return (float) $this->items()->sum(\DB::raw('quantity * unit_price'));
    }

    public function getDiscountAmountAttribute(): float
    {
        return (float) $this->discount;
    }

    public function getTaxAmountAttribute(): float
    {
        return (float) $this->tax;
    }

    public function getTotalAttribute(): float
    {
        return (float) $this->subtotal - (float) $this->discount + (float) $this->tax;
    }

    public function getFormattedNumberAttribute(): string
    {
        return $this->quote_number;
    }

    // Scopes
    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    public function scopeSent($query)
    {
        return $query->where('status', 'sent');
    }

    public function scopeAccepted($query)
    {
        return $query->where('status', 'accepted');
    }

    public function scopeExpired($query)
    {
        return $query->where('status', 'expired')
                     ->whereNotNull('expiry_date')
                     ->where('expiry_date', '<', now());
    }
}
