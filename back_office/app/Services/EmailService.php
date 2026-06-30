<?php

namespace App\Services;

use App\Models\Email;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class EmailService
{
    public function __construct(
        protected ActivityLogService $activityLog,
        protected GmailService $gmail,
    ) {}

    public function sendEmail(Ticket $ticket, string $subject, string $body, User $sender, array $files = []): Email
    {
        return DB::transaction(function () use ($ticket, $subject, $body, $sender, $files) {
            $recipientEmail = $ticket->client_email ?? $ticket->client?->contact_email;
            $recipientName = $ticket->client?->name ?? $recipientEmail;

            $storedAttachments = [];
            foreach ($files as $file) {
                if ($file instanceof UploadedFile) {
                    $path = $file->store('email-attachments', 'public');
                    $storedAttachments[] = [
                        'name' => $file->getClientOriginalName(),
                        'path' => $path,
                        'mime' => $file->getMimeType(),
                        'size' => $file->getSize(),
                    ];
                }
            }

            $email = Email::create([
                'ticket_id' => $ticket->id,
                'sender_email' => $sender->email,
                'sender_name' => $sender->name,
                'receiver_email' => $recipientEmail,
                'receiver_name' => $recipientName,
                'subject' => $subject,
                'body' => $body,
                'body_text' => strip_tags($body),
                'direction' => 'outgoing',
                'is_read' => true,
                'status' => 'answered',
                'sent_by_user_id' => $sender->id,
                'attachments' => !empty($storedAttachments) ? $storedAttachments : null,
                'sent_at' => now(),
            ]);

            $ticket->forceFill([
                'email_thread_id' => $ticket->email_thread_id ?? $email->id,
                'last_message_at' => now(),
            ])->save();

            $this->activityLog->logEmailSent($ticket, $email, $sender);
            $this->gmail->send($email, $sender);

            return $email->load('ticket');
        });
    }

    public function receiveEmail(array $data): Email
    {
        return DB::transaction(function () use ($data) {
            $ticket = null;
            if (!empty($data['ticket_id'])) {
                $ticket = Ticket::find($data['ticket_id']);
            } elseif (!empty($data['gmail_thread_id'])) {
                $ticket = Ticket::where('email_thread_id', $data['gmail_thread_id'])->first();
            } elseif (!empty($data['references'])) {
                $ticket = $this->findTicketByReferences($data['references']);
            }

            $email = Email::create([
                'ticket_id' => $ticket?->id,
                'gmail_message_id' => $data['gmail_message_id'] ?? null,
                'gmail_thread_id' => $data['gmail_thread_id'] ?? null,
                'sender_email' => $data['sender_email'],
                'sender_name' => $data['sender_name'] ?? null,
                'receiver_email' => $data['receiver_email'],
                'receiver_name' => $data['receiver_name'] ?? null,
                'subject' => $data['subject'],
                'body' => $data['body'],
                'body_text' => strip_tags($data['body']),
                'direction' => 'incoming',
                'is_read' => false,
                'status' => 'unread',
                'attachments' => $data['attachments'] ?? null,
                'headers' => $data['headers'] ?? null,
                'sent_at' => $data['sent_at'] ?? now(),
            ]);

            if ($ticket) {
                $ticket->forceFill([
                    'email_thread_id' => $data['gmail_thread_id'] ?? $ticket->email_thread_id,
                    'last_message_at' => now(),
                    'last_customer_reply_at' => now(),
                ])->save();
                $this->activityLog->logEmailReceived($ticket, $email);
            }

            return $email->load('ticket');
        });
    }

    public function markAsRead(Email $email): Email
    {
        $email->update(['is_read' => true, 'status' => 'read']);
        return $email;
    }

    public function markAsUnread(Email $email): Email
    {
        $email->update(['is_read' => false, 'status' => 'unread']);
        return $email;
    }

    public function updateStatus(Email $email, string $status): Email
    {
        $allowed = ['unread', 'read', 'answered', 'pending', 'archived'];
        if (!in_array($status, $allowed)) {
            throw new \InvalidArgumentException("Invalid status: {$status}");
        }

        $email->update([
            'status' => $status,
            'is_read' => in_array($status, ['read', 'answered', 'archived']),
        ]);

        return $email;
    }

    public function getInbox(User $user, array $filters = [], int $perPage = 20)
    {
        $query = Email::with(['ticket', 'sentBy'])->incoming();

        if ($user->role === 'support') {
            $query->whereHas('ticket', function ($q) use ($user) {
                $q->where('assigned_agent_id', $user->id)->orWhere('created_by', $user->id);
            });
        } elseif ($user->role === 'sales') {
            $query->whereHas('ticket', fn ($q) => $q->where('created_by', $user->id));
        }

        if ($search = $filters['search'] ?? null) {
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                    ->orWhere('sender_email', 'like', "%{$search}%")
                    ->orWhere('body', 'like', "%{$search}%");
            });
        }

        if (isset($filters['is_read'])) {
            $query->where('is_read', filter_var($filters['is_read'], FILTER_VALIDATE_BOOLEAN));
        }

        if ($status = $filters['status'] ?? null) {
            $query->where('status', $status);
        }

        if ($ticketId = $filters['ticket_id'] ?? null) {
            $query->where('ticket_id', $ticketId);
        }

        return $query->latest()->paginate($perPage);
    }

    public function getSentEmails(User $user, array $filters = [], int $perPage = 20)
    {
        $query = Email::with(['ticket', 'sentBy'])->outgoing()->where('sent_by_user_id', $user->id);

        if ($search = $filters['search'] ?? null) {
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                    ->orWhere('receiver_email', 'like', "%{$search}%")
                    ->orWhere('body', 'like', "%{$search}%");
            });
        }

        return $query->latest()->paginate($perPage);
    }

    public function countUnread(User $user): int
    {
        $query = Email::where('direction', 'incoming')->where('is_read', false);

        if ($user->role === 'support') {
            $query->whereHas('ticket', function ($q) use ($user) {
                $q->where('assigned_agent_id', $user->id)->orWhere('created_by', $user->id);
            });
        } elseif ($user->role === 'sales') {
            $query->whereHas('ticket', fn ($q) => $q->where('created_by', $user->id));
        }

        return $query->count();
    }

    public function countByStatus(User $user, string $status): int
    {
        $query = Email::where('direction', 'incoming')->where('status', $status);

        if ($user->role === 'support') {
            $query->whereHas('ticket', function ($q) use ($user) {
                $q->where('assigned_agent_id', $user->id)->orWhere('created_by', $user->id);
            });
        } elseif ($user->role === 'sales') {
            $query->whereHas('ticket', fn ($q) => $q->where('created_by', $user->id));
        }

        return $query->count();
    }

    public function getTicketEmails(Ticket $ticket)
    {
        return $ticket->emails()->with(['sentBy'])->latest()->get();
    }

    private function findTicketByReferences(string $references): ?Ticket
    {
        $refs = preg_split('/\s+/', $references);
        foreach ($refs as $ref) {
            $ref = trim($ref, '<> ');
            if (!empty($ref)) {
                $ticket = Ticket::where('email_thread_id', $ref)->first();
                if ($ticket) return $ticket;
            }
        }
        return null;
    }
}
