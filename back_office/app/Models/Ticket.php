<?php
// app/Models/Ticket.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_number',
        'client_id',
        'client_email',
        'email_thread_id',
        'category_id',
        'subject',
        'description',
        'category',
        'source',
        'status',
        'priority',
        'created_by',
        'created_by_type',
        'assigned_to',
        'assigned_agent_id',
        'due_at',
        'last_reply_at',
        'last_customer_reply_at',
        'last_agent_reply_at',
        'solution',
        'resolved_by',
        'resolved_at',
        'closed_at',
        'reopened_at',
        'last_message_at',
        'email_sent_at'
    ];

    protected $casts = [
        'due_at' => 'datetime',
        'last_reply_at' => 'datetime',
        'last_customer_reply_at' => 'datetime',
        'last_agent_reply_at' => 'datetime',
        'resolved_at' => 'datetime',
        'closed_at' => 'datetime',
        'reopened_at' => 'datetime',
        'last_message_at' => 'datetime',
        'email_sent_at' => 'datetime',
    ];

    protected $appends = [
        'status_label',
        'priority_label',
        'category_label',
        'source_label',
        'is_overdue',
    ];

    // Relations
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function categoryModel()
    {
        return $this->belongsTo(TicketCategory::class, 'category_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_agent_id');
    }

    public function assignedAgent()
    {
        return $this->belongsTo(User::class, 'assigned_agent_id');
    }

    public function resolver()
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    public function attachments()
    {
        return $this->hasMany(TicketAttachment::class);
    }

    public function histories()
    {
        return $this->hasMany(TicketHistory::class)->latest();
    }

    public function latestMessage()
    {
        return $this->hasOne(TicketMessage::class)->latestOfMany();
    }

    public function emails()
    {
        return $this->hasMany(Email::class);
    }

    public function activityLogs()
    {
        return $this->hasMany(ActivityLog::class);
    }

    // Accesseurs
    public function getStatusLabelAttribute()
    {
        return [
            'open' => 'Ouvert',
            'in_progress' => 'En cours',
            'waiting_for_customer' => 'En attente du client',
            'resolved' => 'Résolu',
            'closed' => 'Fermé'
        ][$this->status] ?? $this->status;
    }

    public function getPriorityLabelAttribute()
    {
        return [
            'low' => 'Basse',
            'medium' => 'Moyenne',
            'high' => 'Haute',
            'urgent' => 'Urgente'
        ][$this->priority] ?? $this->priority;
    }

    public function getCategoryLabelAttribute(): string
    {
        return $this->categoryModel?->name ?: ($this->category ?: 'General');
    }

    public function getSourceLabelAttribute(): string
    {
        return match ($this->source) {
            'website' => 'Website',
            'api' => 'API',
            'email' => 'Email',
            'phone' => 'Phone Call',
            'chat' => 'Chat',
            default => $this->source ?: 'Manual',
        };
    }

    public function getIsOverdueAttribute(): bool
    {
        return $this->due_at !== null && $this->due_at->isPast() && !in_array($this->status, ['resolved', 'closed'], true);
    }

    // Génération automatique du numéro
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($ticket) {
            if (empty($ticket->ticket_number)) {
                $lastTicket = static::orderBy('id', 'desc')->first();
                $nextNumber = $lastTicket ? (int) substr((string) $lastTicket->ticket_number, 3) + 1 : 1;
                $ticket->ticket_number = 'TK-' . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}
