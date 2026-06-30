<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($subscription) {
            if (empty($subscription->created_by)) {
                $subscription->created_by = auth()->id();
            }
            if (empty($subscription->subscription_number)) {
                $subscription->subscription_number = static::generateSubscriptionNumber();
            }
            if (empty($subscription->billing_cycle)) {
                $subscription->billing_cycle = $subscription->type ?? 'monthly';
            }
        });

        static::created(function ($subscription) {
            $subscription->histories()->create([
                'old_status' => 'new',
                'new_status' => $subscription->status,
                'changed_at' => now(),
            ]);
        });

        static::saving(function ($subscription) {
            if ($subscription->end_date && Carbon::parse($subscription->end_date)->isPast() && $subscription->status !== 'suspended') {
                $subscription->status = 'expired';
            }
            if ($subscription->payment_status === 'paid' && $subscription->status !== 'expired' && $subscription->status !== 'suspended') {
                $subscription->status = 'active';
            }
            if (in_array($subscription->payment_status, ['pending', 'failed']) && ! $subscription->end_date?->isPast() && $subscription->status !== 'suspended') {
                $subscription->status = 'pending';
            }
        });
    }

    public static function generateSubscriptionNumber(): string
    {
        $prefix = 'SUB-';
        $last = static::where('subscription_number', 'like', $prefix.'%')
            ->orderByRaw('CAST(SUBSTRING(subscription_number, '.(strlen($prefix) + 1).') AS UNSIGNED) DESC')
            ->value('subscription_number');

        if ($last) {
            $num = (int) substr($last, strlen($prefix)) + 1;
        } else {
            $num = 1;
        }

        return $prefix.str_pad($num, 6, '0', STR_PAD_LEFT);
    }

    protected $fillable = [
        'client_id',
        'product_id',
        'plan_id',
        'subscription_number',
        'plan_name',
        'type',
        'billing_cycle',
        'start_date',
        'end_date',
        'renewal_date',
        'next_invoice_date',
        'status',
        'source',
        'origin',
        'auto_renew',
        'notes',
        'currency',
        'discount',
        'tax',
        'total_amount',
        'payment_method',
        'payment_status',
        'created_by',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'renewal_date' => 'date',
        'next_invoice_date' => 'date',
        'type' => 'string',
        'status' => 'string',
        'source' => 'string',
        'origin' => 'string',
        'auto_renew' => 'boolean',
        'currency' => 'string',
        'discount' => 'decimal:2',
        'tax' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    protected $appends = [
        'remaining_days',
        'formatted_total',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function plan()
    {
        return $this->belongsTo(SubscriptionPlan::class, 'plan_id');
    }

    public function demoRequest()
    {
        return $this->hasOne(DemoRequest::class);
    }

    public function items()
    {
        return $this->hasMany(SubscriptionItem::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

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

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getFormattedTotalAttribute()
    {
        return $this->total_amount ?? 0;
    }

    public function getRemainingDaysAttribute()
    {
        $endDate = $this->end_date;
        if (! $endDate) {
            return null;
        }

        $now = now();
        if ($now > $endDate) {
            return 0;
        }

        return $now->diffInDays($endDate);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeDueForRenewal($query)
    {
        return $query->where('auto_renew', true)
            ->where('next_invoice_date', '<=', now()->toDateString())
            ->where('status', 'active');
    }

    public function markAsExpired()
    {
        $this->update(['status' => 'expired']);

        return $this;
    }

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
}
