<?php

namespace App\Events;

use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class NewMessageNotification implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(
        public Message $message,
        public Conversation $conversation
    ) {}

    public function broadcastOn(): array
    {
        $channels = [];
        foreach ($this->conversation->activeParticipants as $participant) {
            if ($participant->id !== $this->message->sender_id) {
                $channels[] = new PrivateChannel('user.' . $participant->id);
            }
        }
        return $channels;
    }

    public function broadcastWith(): array
    {
        $lastMessage = [
            'id' => $this->message->id,
            'conversation_id' => $this->message->conversation_id,
            'sender_id' => $this->message->sender_id,
            'sender' => [
                'id' => $this->message->sender->id,
                'name' => $this->message->sender->name,
            ],
            'message' => $this->message->message,
            'status' => $this->message->status,
            'sent_at' => $this->message->sent_at,
            'created_at' => $this->message->created_at,
        ];

        return [
            'conversation_id' => $this->conversation->id,
            'conversation_type' => $this->conversation->type,
            'conversation_name' => $this->conversation->name,
            'last_message' => $lastMessage,
            'sender_name' => $this->message->sender->name,
        ];
    }

    public function broadcastAs(): string
    {
        return 'NewMessageNotification';
    }
}
