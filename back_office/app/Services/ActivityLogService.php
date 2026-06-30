<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Ticket;
use App\Models\Email;
use App\Models\User;

class ActivityLogService
{
    public function log(
        string $action,
        string $description,
        ?User $user = null,
        ?Ticket $ticket = null,
        ?Email $email = null,
        ?array $oldValue = null,
        ?array $newValue = null
    ): ActivityLog {
        return ActivityLog::create([
            'user_id' => $user?->id,
            'ticket_id' => $ticket?->id,
            'email_id' => $email?->id,
            'event' => $action,
            'action' => $action,
            'description' => $description,
            'old_value' => $oldValue,
            'new_value' => $newValue,
            'ip_address' => request()->ip() ?? '127.0.0.1',
        ]);
    }

    public function logTicketCreated(Ticket $ticket, User $actor): ActivityLog
    {
        return $this->log(
            'ticket_created',
            "Ticket {$ticket->ticket_number} created: {$ticket->subject}",
            $actor, $ticket
        );
    }

    public function logTicketUpdated(Ticket $ticket, User $actor, array $changes): ActivityLog
    {
        return $this->log(
            'ticket_updated',
            "Ticket {$ticket->ticket_number} updated",
            $actor, $ticket, null, null, $changes
        );
    }

    public function logTicketAssigned(Ticket $ticket, User $actor, ?User $assignee = null): ActivityLog
    {
        return $this->log(
            'ticket_assigned',
            "Ticket {$ticket->ticket_number} assigned to " . ($assignee?->name ?? 'Unassigned'),
            $actor, $ticket
        );
    }

    public function logTicketStatusChanged(Ticket $ticket, User $actor, string $oldStatus, string $newStatus): ActivityLog
    {
        return $this->log(
            'ticket_status_changed',
            "Ticket {$ticket->ticket_number} status changed from {$oldStatus} to {$newStatus}",
            $actor, $ticket, null, ['status' => $oldStatus], ['status' => $newStatus]
        );
    }

    public function logTicketReopened(Ticket $ticket, User $actor): ActivityLog
    {
        return $this->log(
            'ticket_reopened',
            "Ticket {$ticket->ticket_number} reopened",
            $actor, $ticket
        );
    }

    public function logTicketClosed(Ticket $ticket, User $actor): ActivityLog
    {
        return $this->log(
            'ticket_closed',
            "Ticket {$ticket->ticket_number} closed",
            $actor, $ticket
        );
    }

    public function logEmailSent(Ticket $ticket, Email $email, User $actor): ActivityLog
    {
        return $this->log(
            'email_sent',
            "Email sent to {$email->receiver_email} regarding Ticket {$ticket->ticket_number}",
            $actor, $ticket, $email
        );
    }

    public function logEmailReceived(Ticket $ticket, Email $email): ActivityLog
    {
        return $this->log(
            'email_received',
            "Email received from {$email->sender_email} regarding Ticket {$ticket->ticket_number}",
            null, $ticket, $email
        );
    }

    public function logEmailOpened(Email $email, User $actor): ActivityLog
    {
        return $this->log(
            'email_opened',
            "Email #{$email->id} opened by {$actor->name}",
            $actor, $email->ticket, $email
        );
    }

    public function logEmailReplied(Ticket $ticket, Email $email, User $actor): ActivityLog
    {
        return $this->log(
            'email_replied',
            "Email replied by {$actor->name} regarding Ticket {$ticket->ticket_number}",
            $actor, $ticket, $email
        );
    }

    public function logNoteAdded(Ticket $ticket, User $actor): ActivityLog
    {
        return $this->log(
            'note_added',
            "Internal note added to Ticket {$ticket->ticket_number} by {$actor->name}",
            $actor, $ticket
        );
    }

    public function logUserViewedTicket(Ticket $ticket, User $actor): ActivityLog
    {
        return $this->log(
            'ticket_viewed',
            "Ticket {$ticket->ticket_number} viewed by {$actor->name}",
            $actor, $ticket
        );
    }

    public function paginate(array $filters = [], int $perPage = 20)
    {
        $query = ActivityLog::query()->with(['user', 'ticket', 'email']);

        if ($search = $filters['search'] ?? null) {
            $query->where(function ($q) use ($search) {
                $q->where('action', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('nom', 'like', "%{$search}%")->orWhere('prenom', 'like', "%{$search}%"))
                    ->orWhereHas('ticket', fn ($tq) => $tq->where('ticket_number', 'like', "%{$search}%"));
            });
        }

        if ($userId = $filters['user_id'] ?? null) {
            $query->where('user_id', $userId);
        }

        if ($ticketId = $filters['ticket_id'] ?? null) {
            $query->where('ticket_id', $ticketId);
        }

        if ($action = $filters['action'] ?? null) {
            $query->where('action', $action);
        }

        if ($dateFrom = $filters['date_from'] ?? null) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $filters['date_to'] ?? null) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        return $query->latest()->paginate($perPage);
    }
}
