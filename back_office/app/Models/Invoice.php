<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'subscription_id',
        'invoice_number',
        'amount',
        'currency',
        'status',
        'issued_date',
        'due_date',
        'created_by',
    ];

    protected $casts = [
        'client_id' => 'integer',
        'subscription_id' => 'integer',
        'amount' => 'decimal:2',
        'issued_date' => 'date',
        'due_date' => 'date',
        'status' => 'string',
        'currency' => 'string',
    ];

    protected $appends = [];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($invoice) {
            if (empty($invoice->created_by)) {
                $invoice->created_by = auth()->id();
            }
            if (empty($invoice->invoice_number)) {
                $last = static::where('invoice_number', 'like', 'N°%')
                    ->orderByRaw('CAST(SUBSTRING(invoice_number, 3) AS UNSIGNED) DESC')
                    ->value('invoice_number');

                if ($last) {
                    $num = (int) substr($last, 3) + 1;
                } else {
                    $num = 1;
                }

                $invoice->invoice_number = 'N°'.$num;
            }
        });
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function subscriptions()
    {
        return $this->belongsToMany(
            Subscription::class,
            'subscription_invoices',
            'invoice_id',
            'subscription_id'
        )->withPivot('invoice_type', 'period_start', 'period_end')->withTimestamps();
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }

    public function getPaidAmountAttribute()
    {
        if ($this->relationLoaded('payments')) {
            return (float) $this->payments->where('status', 'confirmed')->sum('amount');
        }
        return (float) $this->payments()->where('status', 'confirmed')->sum('amount');
    }

    public function getDueAmountAttribute()
    {
        return max(0, (float) $this->amount - (float) $this->paid_amount);
    }
}
