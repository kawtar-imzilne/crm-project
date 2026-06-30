<?php

namespace App\Events;

use App\Models\Email;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class EmailReadStatusChanged implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(public Email $email)
    {
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('emails.global'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'email.read_status_changed';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->email->id,
            'is_read' => $this->email->is_read,
            'ticket_id' => $this->email->ticket_id,
        ];
    }
}
