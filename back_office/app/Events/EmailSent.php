<?php

namespace App\Events;

use App\Models\Email;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class EmailSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(public Email $email, public User $sender)
    {
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->email->ticket?->assigned_agent_id),
            new PrivateChannel('emails.global'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'email.sent';
    }
}
