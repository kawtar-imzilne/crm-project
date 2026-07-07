<?php

namespace App\Services;

use App\Events\TicketCreated;
use App\Events\TicketMessageCreated;
use App\Events\TicketUpdated;
use App\Models\Email;
use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Models\TicketMessage;
use App\Models\User;
use App\Services\NotificationService;
use App\Mail\TicketAgentReplyMail;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TicketService
{
    public function __construct(
        protected TicketHistoryService $history,
        protected TicketEmailService $email,
        protected NotificationService $notifications,
    ) {
    }

    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $user = Auth::user();
        $query = Ticket::query()->with(['client', 'creator', 'assignedAgent', 'resolver', 'categoryModel', 'latestMessage']);

        if ($user && $user->role === 'support') {
            $query->where(function ($q) use ($user) {
                $q->where('assigned_agent_id', $user->id)->orWhere('created_by', $user->id);
            });
        }

        $quickFilter = Arr::get($filters, 'quick_filter');
        if ($quickFilter) {
            match ($quickFilter) {
                'my_tickets' => $query->where('created_by', $user?->id),
                'assigned_to_me' => $query->where('assigned_agent_id', $user?->id),
                'assigned_to_users' => $query->whereNotNull('assigned_agent_id'),
                'open_tickets' => $query->where('status', 'open'),
                'in_progress_tickets' => $query->where('status', 'in_progress'),
                'closed_tickets' => $query->where('status', 'closed'),
                default => null,
            };
        }

        foreach (['status', 'priority', 'source'] as $field) {
            if ($value = Arr::get($filters, $field)) {
                $query->where($field, $value);
            }
        }

        if ($value = Arr::get($filters, 'assigned_agent_id')) {
            $query->where('assigned_agent_id', $value);
        }

        if ($value = Arr::get($filters, 'category_id')) {
            $query->where('category_id', $value);
        }

        if ($search = Arr::get($filters, 'search')) {
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                    ->orWhere('ticket_number', 'like', "%{$search}%")
                    ->orWhereHas('client', fn ($cq) => $cq->where('name', 'like', "%{$search}%"));
            });
        }

        return $query->latest()->paginate($perPage);
    }

    public function create(array $data, ?User $actor = null): Ticket
    {
        return DB::transaction(function () use ($data, $actor) {
            $ticket = Ticket::create([
                'client_id' => $data['client_id'],
                'client_email' => $data['client_email'] ?? null,
                'category_id' => $data['category_id'] ?? null,
                'subject' => $data['subject'],
                'description' => $data['description'] ?? null,
                'category' => $data['category'] ?? null,
                'source' => $data['source'] ?? 'manual',
                'status' => $data['status'] ?? 'open',
                'priority' => $data['priority'] ?? 'medium',
                'created_by' => $actor?->id,
                'created_by_type' => $actor?->role ?? 'system',
                'assigned_agent_id' => $actor && $actor->role === 'support'
                    ? $actor->id
                    : ($data['assigned_agent_id'] ?? $data['assigned_to'] ?? null),
                'assigned_to' => $actor && $actor->role === 'support'
                    ? $actor->id
                    : ($data['assigned_agent_id'] ?? $data['assigned_to'] ?? null),
                'due_at' => $data['due_at'] ?? null,
            ]);

            event(new TicketCreated($ticket, $actor));
            $this->email->queueCreatedEmail($ticket);

            if (!empty($data['attachments']) && is_array($data['attachments'])) {
                $this->attachFiles($ticket, $data['attachments'], $actor);
            }

            return $ticket->load(['client', 'creator', 'assignedTo', 'categoryModel', 'attachments']);
        });
    }

    public function update(Ticket $ticket, array $data, ?User $actor = null): Ticket
    {
        return DB::transaction(function () use ($ticket, $data, $actor) {
            $old = $ticket->only(array_keys($data));
            $ticket->fill($data);

            if (array_key_exists('assigned_agent_id', $data) || array_key_exists('assigned_to', $data)) {
                $assignedAgentId = $data['assigned_agent_id'] ?? $data['assigned_to'] ?? null;
                $ticket->assigned_agent_id = $assignedAgentId;
                $ticket->assigned_to = $assignedAgentId;
            }

            if (array_key_exists('status', $data)) {
                if ($data['status'] === 'resolved') {
                    $ticket->resolved_by = $actor?->id;
                    $ticket->resolved_at = now();
                }
                if ($data['status'] === 'closed') {
                    $ticket->closed_at = now();
                }
            }

            $ticket->save();

            event(new TicketUpdated($ticket, $actor, $old));

            $statusWasChanged = array_key_exists('status', $data);
            if ($statusWasChanged && $data['status'] === 'resolved') {
                $this->email->queueResolvedEmail($ticket);
            }
            if ($statusWasChanged && $data['status'] === 'closed') {
                $this->email->queueClosedEmail($ticket);
            }

            return $ticket->load(['client', 'creator', 'assignedAgent', 'resolver', 'categoryModel']);
        });
    }

    public function addReply(Ticket $ticket, array $data, ?User $actor = null): TicketMessage
    {
        return DB::transaction(function () use ($ticket, $data, $actor) {
            $message = $ticket->messages()->create([
                'message' => $data['message'],
                'type' => 'agent_reply',
                'direction' => 'outbound',
                'source' => 'ui',
                'is_internal' => false,
                'sender_id' => $actor?->id,
                'sender_type' => $actor ? $actor::class : null,
                'sender_name' => $actor?->name,
                'sender_email' => $actor?->email,
                'recipient_name' => $ticket->client?->name,
                'recipient_email' => $ticket->client?->contact_email,
                'email_status' => 'queued',
                'metadata' => ['ticket_number' => $ticket->ticket_number],
            ]);

            $ticket->forceFill([
                'status' => 'waiting_for_customer',
                'last_reply_at' => now(),
                'last_agent_reply_at' => now(),
                'last_message_at' => now(),
            ])->save();

            $recipientEmail = $ticket->client_email ?? $ticket->client?->contact_email;
            if ($recipientEmail && $actor) {
                $email = Email::create([
                    'ticket_id' => $ticket->id,
                    'sender_email' => $actor->email,
                    'sender_name' => $actor->name,
                    'receiver_email' => $recipientEmail,
                    'receiver_name' => $ticket->client?->name ?? $recipientEmail,
                    'subject' => 'Re: ' . $ticket->subject,
                    'body' => $data['message'],
                    'body_text' => strip_tags($data['message']),
                    'direction' => 'outgoing',
                    'is_read' => true,
                    'status' => 'answered',
                    'sent_by_user_id' => $actor->id,
                    'sent_at' => now(),
                ]);

                try {
                    app(\App\Services\GmailService::class)->send($email, $actor);
                } catch (\Exception $e) {
                    Log::error('Gmail send from ticket reply failed: ' . $e->getMessage());
                    try {
                        Mail::sendNow(new TicketAgentReplyMail(
                            $message->load(['ticket.client', 'sender', 'attachments'])
                        ));
                    } catch (\Exception $e2) {
                        Log::error('SMTP fallback for ticket reply failed: ' . $e2->getMessage());
                    }
                }
            }

            event(new TicketMessageCreated($ticket, $message, $actor));
            $this->email->queueAgentReplyEmail($message);

            $this->attachFiles($ticket, $data['attachments'] ?? [], $actor, $message);

            return $message->load(['sender', 'attachments']);
        });
    }

    public function addInternalNote(Ticket $ticket, array $data, ?User $actor = null): TicketMessage
    {
        return DB::transaction(function () use ($ticket, $data, $actor) {
            $message = $ticket->messages()->create([
                'message' => $data['message'],
                'type' => 'internal_note',
                'direction' => 'internal',
                'source' => 'ui',
                'is_internal' => true,
                'sender_id' => $actor?->id,
                'sender_type' => $actor ? $actor::class : null,
                'sender_name' => $actor?->name,
                'sender_email' => $actor?->email,
                'email_status' => null,
                'metadata' => ['ticket_number' => $ticket->ticket_number],
            ]);

            $ticket->forceFill(['last_message_at' => now()])->save();

            event(new TicketMessageCreated($ticket, $message, $actor));
            $this->attachFiles($ticket, $data['attachments'] ?? [], $actor, $message);

            return $message->load(['sender', 'attachments']);
        });
    }

    public function attachFiles(Ticket $ticket, array $files, ?User $actor = null, ?TicketMessage $message = null): array
    {
        $stored = [];

        foreach ($files as $file) {
            if ($file instanceof UploadedFile) {
                $path = $file->store('tickets/' . $ticket->id, 'public');
                $stored[] = TicketAttachment::create([
                    'ticket_id' => $ticket->id,
                    'ticket_message_id' => $message?->id,
                    'uploaded_by_id' => $actor?->id,
                    'uploaded_by_type' => $actor ? $actor::class : null,
                    'disk' => 'public',
                    'path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                ]);

                $this->history->record($ticket, 'attachment_added', 'Attachment added', $file->getClientOriginalName(), $actor, [], $stored[array_key_last($stored)]->toArray());
            }
        }

        return $stored;
    }
}
