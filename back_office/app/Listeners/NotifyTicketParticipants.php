<?php

namespace App\Listeners;

use App\Events\TicketCreated;
use App\Events\TicketMessageCreated;
use App\Events\TicketUpdated;
use App\Models\Ticket;
use App\Services\NotificationService;

class NotifyTicketParticipants
{
    public function __construct(protected NotificationService $notifications)
    {
    }

    public function handle(object $event): void
    {
        if ($event instanceof TicketCreated && $event->ticket->assigned_agent_id) {
            $this->notifications->send($event->ticket->assigned_agent_id, 'New ticket assigned', $event->ticket->ticket_number . ' - ' . $event->ticket->subject, 'ticket.assigned', Ticket::class, $event->ticket->id, ['ticket_number' => $event->ticket->ticket_number]);
        }

        if ($event instanceof TicketUpdated && $event->ticket->assigned_agent_id) {
            $this->notifications->send($event->ticket->assigned_agent_id, 'Ticket updated', $event->ticket->ticket_number . ' has been updated', 'ticket.updated', Ticket::class, $event->ticket->id, ['status' => $event->ticket->status]);
        }

        if ($event instanceof TicketMessageCreated && $event->ticket->assigned_agent_id) {
            $this->notifications->send($event->ticket->assigned_agent_id, $event->message->is_internal ? 'Internal note added' : 'Customer reply received', $event->ticket->ticket_number . ' - ' . $event->message->message, $event->message->is_internal ? 'ticket.note' : 'ticket.reply', Ticket::class, $event->ticket->id, ['message_id' => $event->message->id]);
        }
    }
}
