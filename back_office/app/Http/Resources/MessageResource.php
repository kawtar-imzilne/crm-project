<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'conversation_id' => $this->conversation_id,
            'sender_id' => $this->sender_id,
            'sender' => $this->whenLoaded('sender', fn() => [
                'id' => $this->sender->id,
                'nom' => $this->sender->nom,
                'prenom' => $this->sender->prenom,
                'name' => $this->sender->name,
            ]),
            'message' => $this->message,
            'attachments' => $this->whenLoaded('attachments', fn() => $this->attachments->map(fn($a) => [
                'id' => $a->id,
                'file_name' => $a->file_name,
                'url' => $a->url,
                'file_type' => $a->file_type,
                'mime_type' => $a->mime_type,
                'file_size' => $a->file_size,
                'size_formatted' => $a->size_formatted,
            ])),
            'status' => $this->status,
            'sent_at' => $this->sent_at,
            'created_at' => $this->created_at,
        ];
    }
}
