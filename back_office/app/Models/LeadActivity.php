<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class LeadActivity extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'lead_id',
        'user_id',
        'type',
        'subject',
        'description',
        'status',
        'due_date',
        'completed_at',
        'reminder_at',
        'priority',
        'result',
        'duration_minutes',
        'assigned_to', // ✅ Ajout de assigned_to

    ];

    protected $casts = [
        'type' => 'string',
        'status' => 'string',
        'priority' => 'string',

        'due_date' => 'datetime',
        'completed_at' => 'datetime',
        'reminder_at' => 'datetime',

        'duration_minutes' => 'integer',
    ];

    // Auto relations removed for performance — use ->with() explicitly where needed

    // Relationships
    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
    
    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function scopeOwnedBy($query, $user)
    {
        return $query->where(function($q) use ($user) {
            $q->where('user_id', $user->id)
              ->orWhere('assigned_to', $user->id);
        });
    }
    
}