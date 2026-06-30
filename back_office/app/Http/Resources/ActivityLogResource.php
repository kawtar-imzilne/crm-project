<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource
{
    public function toArray($request): array
    {
        $causerName = null;
        if ($this->relationLoaded('causer') && $this->causer) {
            $causerName = $this->causer->name ?? $this->causer->email ?? 'System';
        }

        return [
            'id' => $this->id,
            'event' => $this->event,
            'properties' => $this->properties,
            'description' => $this->properties['description'] ?? '',
            'recipient' => $this->properties['recipient'] ?? null,
            'sent_at' => $this->properties['sent_at'] ?? $this->created_at?->toDateTimeString(),
            'causer_name' => $causerName,
            'created_at' => $this->created_at?->toDateTimeString(),
        ];
    }
}
