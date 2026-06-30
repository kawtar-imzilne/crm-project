<?php

namespace App\Events;

use App\Models\Email;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class EmailReceived implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(public Email $email)
    {
    }

    public function broadcastOn(): array
    {
        $channels = [new PrivateChannel('emails.global')];

        if ($this->email->ticket?->assigned_agent_id) {
            $channels[] = new PrivateChannel('user.' . $this->email->ticket->assigned_agent_id);
        }

        if ($this->email->ticket?->created_by) {
            $channels[] = new PrivateChannel('user.' . $this->email->ticket->created_by);
        }

        return $channels;
    }

    public function broadcastAs(): string
    {
        return 'email.received';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->email->id,
            'ticket_id' => $this->email->ticket_id,
            'gmail_message_id' => $this->email->gmail_message_id,
            'gmail_thread_id' => $this->email->gmail_thread_id,
            'sender_email' => $this->email->sender_email,
            'sender_name' => $this->email->sender_name,
            'subject' => $this->email->subject,
            'status' => $this->email->status,
            'direction' => $this->email->direction,
            'created_at' => $this->email->created_at,
        ];
    }
}
