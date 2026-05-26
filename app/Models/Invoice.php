<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'subscription_id', // MODIF ODOO : lien entre facture et abonnement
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

    // Relationships
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function getPaidAmountAttribute()
    {
        return $this->payments()->sum('amount');
    }

    public function getDueAmountAttribute()
    {
        return max(0, $this->total_amount - $this->paid_amount);
    }
}
