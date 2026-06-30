<?php

namespace App\Listeners;

use App\Events\TicketCreated;
use App\Events\TicketMessageCreated;
use App\Events\TicketUpdated;
use App\Services\ActivityLogService;
use App\Services\TicketHistoryService;

class RecordTicketHistory
{
    public function __construct(
        protected TicketHistoryService $history,
        protected ActivityLogService $activityLog
    ) {
    }

    public function handle(object $event): void
    {
        if ($event instanceof TicketCreated) {
            $this->history->record($event->ticket, 'created', 'Ticket created', $event->ticket->subject, $event->actor);
            if ($event->actor) {
                $this->activityLog->logTicketCreated($event->ticket, $event->actor);
            }
        }

        if ($event instanceof TicketUpdated) {
            $this->history->record($event->ticket, 'updated', 'Ticket updated', null, $event->actor, $event->changes, $event->ticket->fresh()->toArray());
            if ($event->actor) {
                $changes = $event->changes;
                if (isset($changes['status'])) {
                    $this->activityLog->logTicketStatusChanged($event->ticket, $event->actor, $changes['status'][0] ?? $event->ticket->status, $event->ticket->status);
                } elseif (isset($changes['assigned_agent_id'])) {
                    $this->activityLog->logTicketAssigned($event->ticket, $event->actor);
                } else {
                    $this->activityLog->logTicketUpdated($event->ticket, $event->actor, $changes);
                }
            }
        }

        if ($event instanceof TicketMessageCreated) {
            $eventName = $event->message->is_internal ? 'internal_note_added' : 'reply_added';
            $this->history->record($event->ticket, $eventName, $event->message->is_internal ? 'Internal note added' : 'Reply added', $event->message->message, $event->actor);
            if ($event->actor) {
                if ($event->message->is_internal) {
                    $this->activityLog->logNoteAdded($event->ticket, $event->actor);
                }
            }
        }
    }
}
