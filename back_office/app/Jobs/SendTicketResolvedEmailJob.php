<?php

namespace App\Jobs;

use App\Mail\TicketResolvedMail;
use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendTicketResolvedEmailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $ticketId)
    {
    }

    public function handle(): void
    {
        $ticket = Ticket::with('client')->find($this->ticketId);

        if (! $ticket || ! $ticket->client?->contact_email) {
            return;
        }

        try {
            Mail::to($ticket->client->contact_email)->sendNow(new TicketResolvedMail($ticket));
        } catch (\Throwable $e) {
            Log::error('Ticket resolved email failed', ['ticket_id' => $ticket->id, 'error' => $e->getMessage()]);
        }
    }
}
