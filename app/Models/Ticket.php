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
        'subject',
        'description',
        'category',
        'status',
        'priority',
        'created_by',
        'created_by_type',
        'assigned_to',
        'solution',
        'resolved_by',
        'resolved_at',
        'email_sent_at'
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
        'email_sent_at' => 'datetime',
    ];

    // Relations
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function resolver()
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    // Accesseurs
    public function getStatusLabelAttribute()
    {
        return [
            'open' => 'Ouvert',
            'in_progress' => 'En cours',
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

    // Génération automatique du numéro
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($ticket) {
            if (empty($ticket->ticket_number)) {
                $lastTicket = static::orderBy('id', 'desc')->first();
                $nextNumber = $lastTicket ? intval(substr($lastTicket->ticket_number, 3)) + 1 : 1;
                $ticket->ticket_number = 'TK-' . str_pad($nextNumber, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}