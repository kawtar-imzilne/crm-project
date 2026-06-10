<?php

namespace App\Listeners;

use App\Events\TicketCreated;
use App\Events\TicketMessageCreated;
use App\Events\TicketUpdated;
use App\Services\TicketHistoryService;

class RecordTicketHistory
{
    public function __construct(protected TicketHistoryService $history)
    {
    }

    public function handle(object $event): void
    {
        if ($event instanceof TicketCreated) {
            $this->history->record($event->ticket, 'created', 'Ticket created', $event->ticket->subject, $event->actor);
        }

        if ($event instanceof TicketUpdated) {
            $this->history->record($event->ticket, 'updated', 'Ticket updated', null, $event->actor, $event->changes, $event->ticket->fresh()->toArray());
        }

        if ($event instanceof TicketMessageCreated) {
            $eventName = $event->message->is_internal ? 'internal_note_added' : 'reply_added';
            $this->history->record($event->ticket, $eventName, $event->message->is_internal ? 'Internal note added' : 'Reply added', $event->message->message, $event->actor);
        }
    }
}
