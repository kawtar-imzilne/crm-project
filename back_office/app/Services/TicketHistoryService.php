<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketHistory;
use App\Models\User;

class TicketHistoryService
{
    public function record(Ticket $ticket, string $event, string $title, ?string $description = null, ?User $actor = null, array $oldValues = [], array $newValues = [], array $metadata = []): TicketHistory
    {
        return TicketHistory::create([
            'ticket_id' => $ticket->id,
            'actor_id' => $actor?->id,
            'actor_type' => $actor ? $actor::class : null,
            'event' => $event,
            'title' => $title,
            'description' => $description,
            'old_values' => $oldValues ?: null,
            'new_values' => $newValues ?: null,
            'metadata' => $metadata ?: null,
        ]);
    }
}
