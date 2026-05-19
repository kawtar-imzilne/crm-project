<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'ticket_number',
        'subject',
        'description',
        'status',
        'priority',
        'category',
        'assigned_to',
        'resolved_at' // Ajoutez resolved_at plus tard si besoin
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
    ];

    // Relations
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    // Accesseurs pour le statut (optionnel)
    public function getStatusLabelAttribute()
    {
        return [
            'open' => 'Ouvert',
            'in_progress' => 'En cours',
            'resolved' => 'Résolu'
        ][$this->status] ?? $this->status;
    }

    public function getPriorityLabelAttribute()
    {
        return [
            'low' => 'Basse',
            'medium' => 'Moyenne',
            'high' => 'Haute'
        ][$this->priority] ?? $this->priority;
    }

    public function getCategoryLabelAttribute()
    {
        return $this->category ?? 'Général';
    }

    // Générer automatiquement le numéro de ticket
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($ticket) {
            if (empty($ticket->ticket_number)) {
                $lastTicket = static::orderBy('id', 'desc')->first();
                $nextNumber = $lastTicket ? intval(substr($lastTicket->ticket_number, 3)) + 1 : 1;
                $ticket->ticket_number = 'TK-' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
            }
        });
    }
}