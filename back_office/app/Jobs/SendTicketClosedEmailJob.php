<?php

namespace App\Jobs;

use App\Mail\TicketClosedMail;
use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendTicketClosedEmailJob implements ShouldQueue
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
            Mail::to($ticket->client->contact_email)->sendNow(new TicketClosedMail($ticket));
        } catch (\Throwable $e) {
            Log::error('Ticket closed email failed', ['ticket_id' => $ticket->id, 'error' => $e->getMessage()]);
        }
    }
}
