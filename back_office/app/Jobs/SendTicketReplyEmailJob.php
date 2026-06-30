<?php

namespace App\Jobs;

use App\Mail\TicketAgentReplyMail;
use App\Models\TicketMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendTicketReplyEmailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $ticketMessageId)
    {
    }

    public function handle(): void
    {
        $message = TicketMessage::with(['ticket.client', 'sender', 'attachments'])->find($this->ticketMessageId);

        if (! $message || ! $message->ticket?->client?->contact_email) {
            return;
        }

        try {
            Mail::to($message->ticket->client->contact_email)->sendNow(new TicketAgentReplyMail($message));

            $message->forceFill([
                'email_status' => 'sent',
                'email_sent_at' => now(),
                'email_message_id' => 'ticket-message-' . $message->id,
                'recipient_email' => $message->ticket->client->contact_email,
                'recipient_name' => $message->ticket->client->name,
            ])->save();
        } catch (\Throwable $e) {
            Log::error('Ticket reply email failed', ['ticket_message_id' => $message->id, 'error' => $e->getMessage()]);
            $message->forceFill(['email_status' => 'failed', 'email_failure_reason' => $e->getMessage()])->save();
        }
    }
}
