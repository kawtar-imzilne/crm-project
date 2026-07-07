<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'payment_number',
        'amount',
        'payment_method',
        'payment_date',
        'status',
        'transaction_id',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'date',
        'status' => PaymentStatus::class,
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($payment) {
            if (empty($payment->created_by)) {
                $payment->created_by = auth()->id();
            }
            if (empty($payment->payment_number)) {
                $payment->payment_number = static::generatePaymentNumber();
            }
            if (empty($payment->status)) {
                $payment->status = PaymentStatus::Pending;
            }
        });
    }

    public static function generatePaymentNumber(): string
    {
        $last = static::where('payment_number', 'like', 'N°%')
            ->orderByRaw('CAST(SUBSTRING(payment_number, 3) AS UNSIGNED) DESC')
            ->value('payment_number');

        $num = $last ? (int) substr($last, 3) + 1 : 1;

        return 'N°'.$num;
    }

    // Relationships
    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    public function client()
    {
        return $this->hasOneThrough(Client::class, Invoice::class, 'id', 'id', 'invoice_id', 'client_id');
    }

    public function histories()
    {
        return $this->hasMany(PaymentHistory::class);
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }
}
