<?php

namespace App\Services;

use App\Models\Email;
use App\Models\Ticket;
use App\Models\User;
use App\Services\NotificationService;

class EmailNotificationService
{
    public function __construct(
        protected NotificationService $notifications,
        protected ActivityLogService $activityLog,
    ) {}

    public function notifyNewEmail(Email $email): void
    {
        $ticket = $email->ticket;
        if (!$ticket) return;

        $users = collect();

        if ($ticket->assigned_agent_id) {
            $users->push($ticket->assignedAgent);
        }
        if ($ticket->created_by) {
            $users->push($ticket->creator);
        }

        User::whereIn('role', ['admin', 'support'])->each(function ($admin) use ($users) {
            $users->push($admin);
        });

        $users = $users->unique('id')->filter();

        foreach ($users as $user) {
            $this->notifications->send(
                $user->id,
                $email->sender_name ?? $email->sender_email,
                mb_substr($email->subject, 0, 100),
                'email_received',
                Email::class,
                $email->id,
                [
                    'email_id' => $email->id,
                    'ticket_id' => $ticket->id,
                    'ticket_number' => $ticket->ticket_number,
                    'sender' => $email->sender_name ?? $email->sender_email,
                    'subject' => $email->subject,
                ]
            );
        }
    }
}
