<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Email extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_id',
        'gmail_message_id',
        'gmail_thread_id',
        'sender_email',
        'sender_name',
        'receiver_email',
        'receiver_name',
        'subject',
        'body',
        'body_text',
        'direction',
        'is_read',
        'status',
        'sent_by_user_id',
        'attachments',
        'headers',
        'sent_at',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'attachments' => 'array',
        'headers' => 'array',
        'sent_at' => 'datetime',
    ];

    protected $appends = ['gmail_url'];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function sentBy()
    {
        return $this->belongsTo(User::class, 'sent_by_user_id');
    }

    public function getGmailUrlAttribute(): ?string
    {
        if ($this->gmail_thread_id) {
            return 'https://mail.google.com/mail/u/0/#inbox/' . $this->gmail_thread_id;
        }
        if ($this->gmail_message_id) {
            return 'https://mail.google.com/mail/u/0/#all/' . $this->gmail_message_id;
        }
        return null;
    }

    public function scopeIncoming($query)
    {
        return $query->where('direction', 'incoming');
    }

    public function scopeOutgoing($query)
    {
        return $query->where('direction', 'outgoing');
    }

    public function scopeUnread($query)
    {
        return $query->where('is_read', false)->where('direction', 'incoming');
    }
}
