<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $authUser = $request->user();
        $pivot = $authUser ? $this->allParticipants->find($authUser->id)?->pivot : null;

        $data = [
            'id' => $this->id,
            'type' => $this->type,
            'name' => $this->name,
            'created_by' => $this->created_by,
            'is_creator' => $authUser && $this->created_by === $authUser->id,
            'last_message' => $this->whenLoaded('lastMessage', fn() => new MessageResource($this->lastMessage)),
            'unread_count' => $this->when($pivot, function () use ($authUser, $pivot) {
                $lastRead = $pivot->last_read_at;
                $deletedAt = $pivot->deleted_at;
                return $this->messages()
                    ->where('sender_id', '!=', $authUser->id)
                    ->where('created_at', '>', $lastRead ?? '1970-01-01')
                    ->when($deletedAt, fn($q) => $q->where('created_at', '<=', $deletedAt))
                    ->count();
            }, 0),
            'last_read_at' => $pivot?->last_read_at,
            'deleted_at' => $pivot?->deleted_at,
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
