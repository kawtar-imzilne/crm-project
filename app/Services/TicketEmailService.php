<?php

namespace App\Services;

use App\Jobs\SendTicketClosedEmailJob;
use App\Jobs\SendTicketCreatedEmailJob;
use App\Jobs\SendTicketReplyEmailJob;
use App\Jobs\SendTicketResolvedEmailJob;
use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Models\TicketMessage;
use Illuminate\Support\Facades\Storage;

class TicketEmailService
{
    public function queueAgentReplyEmail(TicketMessage $message): void
    {
        SendTicketReplyEmailJob::dispatch($message->id);
    }

    public function queueCreatedEmail(Ticket $ticket): void
    {
        SendTicketCreatedEmailJob::dispatch($ticket->id);
    }

    public function queueResolvedEmail(Ticket $ticket): void
    {
        SendTicketResolvedEmailJob::dispatch($ticket->id);
    }

    public function queueClosedEmail(Ticket $ticket): void
    {
        SendTicketClosedEmailJob::dispatch($ticket->id);
    }

    public function parseInboundTicketReference(array $payload): ?string
    {
        $headers = array_change_key_case($payload['headers'] ?? [], CASE_LOWER);

        if (!empty($headers['x-ticket-number'])) {
            return strtoupper((string) $headers['x-ticket-number']);
        }

        $subject = $payload['subject'] ?? '';
        $text = $payload['text'] ?? $payload['body'] ?? '';

        foreach ([$subject, $text] as $candidate) {
            if (preg_match('/TK-\d{4,}/i', (string) $candidate, $matches)) {
                return strtoupper($matches[0]);
            }
        }

        if (!empty($headers['x-ticket-message-id'])) {
            $messageId = (string) $headers['x-ticket-message-id'];
            if (str_starts_with($messageId, 'ticket-message-')) {
                $ticketMessageId = (int) str_replace('ticket-message-', '', $messageId);
                return Ticket::whereHas('messages', fn ($q) => $q->where('id', $ticketMessageId))->value('ticket_number');
            }
        }

        return $payload['ticket_number'] ?? null;
    }

    public function createInboundMessage(Ticket $ticket, array $payload): TicketMessage
    {
        $from = $payload['from'] ?? $payload['sender_email'] ?? null;
        $fromName = $payload['from_name'] ?? $payload['sender_name'] ?? null;
        $body = $payload['text'] ?? $payload['body'] ?? $payload['html'] ?? '';

        return $ticket->messages()->create([
            'message' => trim(strip_tags((string) $body)),
            'type' => 'customer_reply',
            'direction' => 'inbound',
            'source' => 'email',
            'is_internal' => false,
            'sender_name' => $fromName,
            'sender_email' => $from,
            'recipient_email' => $ticket->client?->contact_email,
            'recipient_name' => $ticket->client?->name,
            'email_status' => 'received',
            'email_received_at' => now(),
            'metadata' => $payload,
        ]);
    }

    public function reopenTicketOnCustomerReply(Ticket $ticket): void
    {
        $wasResolvedOrClosed = in_array($ticket->status, ['resolved', 'closed'], true);

        $ticket->forceFill([
            'status' => 'open',
            'reopened_at' => $wasResolvedOrClosed ? now() : $ticket->reopened_at,
            'last_customer_reply_at' => now(),
            'last_reply_at' => now(),
            'last_message_at' => now(),
        ])->save();
    }

    public function storeInboundAttachments(Ticket $ticket, TicketMessage $message, array $attachments): void
    {
        foreach ($attachments as $item) {
            $filename = $item['filename'] ?? 'attachment';
            $content = $item['content'] ?? null;
            $mimeType = $item['mime_type'] ?? null;
            $size = $item['size'] ?? 0;

            if (! $content) {
                continue;
            }

            $decoded = @base64_decode($content, true);

            if ($decoded === false) {
                continue;
            }

            $path = 'tickets/' . $ticket->id . '/' . uniqid() . '_' . $filename;
            Storage::disk('public')->put($path, $decoded);

            TicketAttachment::create([
                'ticket_id' => $ticket->id,
                'ticket_message_id' => $message->id,
                'disk' => 'public',
                'path' => $path,
                'original_name' => $filename,
                'mime_type' => $mimeType,
                'size' => $size ?: strlen($decoded),
            ]);
        }
    }
}
