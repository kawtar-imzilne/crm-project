<?php

namespace App\Jobs;

use App\Mail\TicketCreatedMail;
use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendTicketCreatedEmailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $ticketId)
    {
    }

    public function handle(): void
    {
        $ticket = Ticket::with(['client', 'attachments'])->find($this->ticketId);

        if (! $ticket || ! $ticket->client?->contact_email) {
            return;
        }

        try {
            Mail::to($ticket->client->contact_email)->sendNow(new TicketCreatedMail($ticket));

            $ticket->forceFill(['email_sent_at' => now()])->save();
        } catch (\Throwable $e) {
            Log::error('Ticket created email failed', ['ticket_id' => $ticket->id, 'error' => $e->getMessage()]);
        }
    }
}
