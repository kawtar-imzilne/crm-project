<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuoteItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'quote_id',
        'product_id',
        'quantity',
        'unit_price',
        'discount',
        'tax_rate',
        'total_price',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'total_price' => 'decimal:2',
    ];

    public function quote()
    {
        return $this->belongsTo(Quote::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($item) {
            $item->calculateTotal();
        });

        static::updating(function ($item) {
            $item->calculateTotal();
        });
    }

    public function calculateTotal(): void
    {
        $lineTotal = $this->quantity * $this->unit_price;
        $discountAmount = $this->discount > 0 ? $lineTotal * ($this->discount / 100) : 0;
        $afterDiscount = $lineTotal - $discountAmount;
        $taxAmount = $this->tax_rate > 0 ? $afterDiscount * ($this->tax_rate / 100) : 0;
        $this->total_price = $afterDiscount + $taxAmount;
    }
}
