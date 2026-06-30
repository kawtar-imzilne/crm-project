<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $authUser = $request->user();

        $data = [
            'id' => $this->id,
            'type' => $this->type,
            'name' => $this->name,
            'created_by' => $this->created_by,
            'is_creator' => $authUser && $this->created_by === $authUser->id,
            'last_message' => $this->whenLoaded('lastMessage', fn() => new MessageResource($this->lastMessage)),
            'unread_count' => (int) ($this->unread_count ?? 0),
            'last_read_at' => $this->last_read_at,
            'deleted_at' => $this->deleted_at,
            'created_at' => $this->created_at,
        ];

        if ($this->isDirect()) {
            $participant = $this->activeParticipants->first(fn($u) => $u->id !== $authUser?->id);
            $data['participant'] = $participant ? [
                'id' => $participant->id,
                'nom' => $participant->nom,
                'prenom' => $participant->prenom,
                'name' => $participant->name,
            ] : null;
        }

        if ($this->isGroup()) {
            $data['participants'] = $this->activeParticipants->map(fn($u) => [
                'id' => $u->id,
                'nom' => $u->nom,
                'prenom' => $u->prenom,
                'name' => $u->name,
            ]);
        }

        return $data;
    }
}
