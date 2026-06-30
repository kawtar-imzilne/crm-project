<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Services\NotificationService;
use App\Services\TicketEmailService;
use App\Services\TicketHistoryService;
use App\Services\TicketService;
use Illuminate\Http\Request;

class TicketEmailWebhookController extends Controller
{
    public function __construct(
        protected TicketEmailService $emails,
        protected TicketHistoryService $history,
        protected NotificationService $notifications,
        protected TicketService $tickets,
    ) {
    }

    public function store(Request $request)
    {
        $payload = $request->validate([
            'ticket_number' => ['nullable', 'string'],
            'subject' => ['nullable', 'string'],
            'from' => ['nullable', 'email'],
            'from_name' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'text' => ['nullable', 'string'],
            'message_id' => ['nullable', 'string'],
            'headers' => ['nullable', 'array'],
            'attachments' => ['nullable', 'array'],
            'attachments.*.filename' => ['required_with:attachments', 'string'],
            'attachments.*.content' => ['required_with:attachments', 'string'],
            'attachments.*.mime_type' => ['nullable', 'string'],
            'attachments.*.size' => ['nullable', 'integer'],
        ]);

        $ticketNumber = $this->emails->parseInboundTicketReference($payload);
        $ticket = $ticketNumber ? Ticket::where('ticket_number', $ticketNumber)->first() : null;

        if (! $ticket) {
            return response()->json(['message' => 'Ticket not found'], 404);
        }

        $message = $this->emails->createInboundMessage($ticket, $payload);

        if (! empty($payload['attachments'])) {
            $this->emails->storeInboundAttachments($ticket, $message, $payload['attachments']);
        }

        $uploadedFiles = $request->file('attachments_files', []);
        if (! empty($uploadedFiles)) {
            $this->tickets->attachFiles($ticket, $uploadedFiles, null, $message);
        }

        $this->emails->reopenTicketOnCustomerReply($ticket);
        $this->history->record($ticket, 'customer_replied', 'Customer replied by email', null, null, [], $message->toArray(), $payload);

        if ($ticket->assigned_agent_id) {
            $this->notifications->send($ticket->assigned_agent_id, 'Customer replied by email', $ticket->ticket_number . ' - ' . $ticket->subject, 'ticket.customer_reply', Ticket::class, $ticket->id, ['message_id' => $message->id]);
        }

        return response()->json(['message' => 'Inbound email processed', 'ticket' => $ticket->fresh(['client', 'assignedTo', 'messages.sender', 'attachments', 'histories'])]);
    }
}
