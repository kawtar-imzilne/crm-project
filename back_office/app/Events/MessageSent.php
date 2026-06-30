<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    public function __construct(
        public Message $message
    ) {}

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel('conversations.' . $this->message->conversation_id);
    }

    public function broadcastAs(): string
    {
        return 'MessageSent';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->message->id,
            'conversation_id' => $this->message->conversation_id,
            'sender_id' => $this->message->sender_id,
            'sender' => [
                'id' => $this->message->sender->id,
                'nom' => $this->message->sender->nom,
                'prenom' => $this->message->sender->prenom,
                'name' => $this->message->sender->name,
            ],
            'message' => $this->message->message,
            'attachments' => $this->message->relationLoaded('attachments')
                ? $this->message->attachments->map(fn($a) => [
                    'id' => $a->id,
                    'file_name' => $a->file_name,
                    'url' => $a->url,
                    'file_type' => $a->file_type,
                    'mime_type' => $a->mime_type,
                    'file_size' => $a->file_size,
                    'size_formatted' => $a->size_formatted,
                ]) : [],
            'status' => $this->message->status,
            'sent_at' => $this->message->sent_at,
            'created_at' => $this->message->created_at,
        ];
    }
}
