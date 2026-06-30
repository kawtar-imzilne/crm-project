<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DemoRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'company_name',
        'contact_name',
        'contact_email',
        'contact_phone',
        'product_id',
        'message',
        'status',
        'subscription_id',
        'notes',
    ];

    protected $casts = [
        'status' => 'string',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }
}
