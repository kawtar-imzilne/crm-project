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
        'total_amount',
        'status',
        'issued_date',
        'due_date',
    ];

    protected $casts = [
        'client_id' => 'integer',
        'subscription_id' => 'integer',
        'total_amount' => 'decimal:2',
        'issued_date' => 'date',
        'due_date' => 'date',
        'status' => 'string',
    ];

    protected $appends = [
        'paid_amount',
        'due_amount',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($invoice) {
            if (empty($invoice->invoice_number)) {
                $last = static::where('invoice_number', 'like', 'INV-%')
                    ->orderByRaw('CAST(SUBSTRING(invoice_number, 5) AS UNSIGNED) DESC')
                    ->value('invoice_number');

                if ($last) {
                    $num = (int) substr($last, 4) + 1;
                } else {
                    $num = 1;
                }

                $invoice->invoice_number = 'INV-'.str_pad($num, 4, '0', STR_PAD_LEFT);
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
        return $this->payments()->where('status', 'paid')->sum('amount');
    }

    public function getDueAmountAttribute()
    {
        return max(0, $this->total_amount - $this->paid_amount);
    }
}
