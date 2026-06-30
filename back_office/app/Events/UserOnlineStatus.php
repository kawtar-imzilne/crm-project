<?php

namespace App\Events;

use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class UserOnlineStatus implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(
        public User $user,
        public bool $isOnline
    ) {}

    public function broadcastOn(): array
    {
        $channels = [];
        foreach ($this->user->conversations as $conversation) {
            foreach ($conversation->activeParticipants as $participant) {
                if ($participant->id !== $this->user->id) {
                    $channels[] = new PrivateChannel('user.' . $participant->id);
                }
            }
        }
        return $channels;
    }

    public function broadcastWith(): array
    {
        return [
            'user_id' => $this->user->id,
            'is_online' => $this->isOnline,
            'last_seen_at' => $this->user->last_seen_at?->toISOString(),
        ];
    }

    public function broadcastAs(): string
    {
        return 'UserOnlineStatus';
    }
}
