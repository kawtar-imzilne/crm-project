<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TicketMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_id',
        'message',
        'type',
        'direction',
        'source',
        'is_internal',
        'sender_id',
        'sender_type',
        'sender_name',
        'sender_email',
        'recipient_name',
        'recipient_email',
        'email_status',
        'email_message_id',
        'email_failure_reason',
        'email_sent_at',
        'email_delivered_at',
        'email_received_at',
        'metadata',
    ];

    protected $casts = [
        'is_internal' => 'boolean',
        'email_sent_at' => 'datetime',
        'email_delivered_at' => 'datetime',
        'email_received_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function sender()
    {
        return $this->morphTo();
    }

    public function attachments()
    {
        return $this->hasMany(TicketAttachment::class);
    }
}
