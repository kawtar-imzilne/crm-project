<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    use HasFactory;

    protected $fillable = [
        'lead_id',
        'name',
        'city',
        'contact_name',
        'contact_email',
        'contact_phone',
        'category_id',
        'status',
        'priority',
        'notes',
        'created_by',
    ];

    public function getEmailAttribute()
    {
        return $this->contact_email;
    }

    public function setEmailAttribute($value)
    {
        $this->attributes['contact_email'] = $value;
    }

    public function getPhoneAttribute()
    {
        return $this->contact_phone;
    }

    public function setPhoneAttribute($value)
    {
        $this->attributes['contact_phone'] = $value;
    }

    // Relationships
    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function classifications()
    {
        return $this->belongsToMany(Classification::class, 'client_classification');
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'client_products')->withPivot(['start_date', 'end_date']);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function quotes()
    {
        return $this->hasMany(Quote::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function payments()
    {
        return $this->hasManyThrough(Payment::class, Invoice::class, 'client_id', 'invoice_id');
    }

    // Relation inverse avec les tickets
    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Vérifier si le client a des tickets
    public function hasTickets()
    {
        return $this->tickets()->exists();
    }

    // Compter les tickets du client
    public function getTicketsCountAttribute()
    {
        return $this->tickets()->count();
    }

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->created_by)) {
                $model->created_by = auth()->id();
            }
        });
    }
}
