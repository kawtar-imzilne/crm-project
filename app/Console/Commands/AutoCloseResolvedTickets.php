<?php

namespace App\Console\Commands;

use App\Jobs\SendTicketClosedEmailJob;
use App\Models\Ticket;
use App\Models\TicketHistory;
use Illuminate\Console\Command;

class AutoCloseResolvedTickets extends Command
{
    protected $signature = 'tickets:auto-close-resolved';
    protected $description = 'Auto-close tickets that have been resolved for more than 1 day with no customer reply';

    public function handle(): void
    {
        $cutoff = now()->subDay();

        $tickets = Ticket::where('status', 'resolved')
            ->where(function ($q) use ($cutoff) {
                $q->whereNull('last_customer_reply_at')
                    ->where('resolved_at', '<=', $cutoff)
                    ->orWhere(function ($q2) use ($cutoff) {
                        $q2->whereNotNull('last_customer_reply_at')
                            ->where('last_customer_reply_at', '<=', $cutoff);
                    });
            })
            ->get();

        $count = 0;

        foreach ($tickets as $ticket) {
            $ticket->forceFill([
                'status' => 'closed',
                'closed_at' => now(),
            ])->save();

            TicketHistory::create([
                'ticket_id' => $ticket->id,
                'actor_id' => null,
                'actor_type' => null,
                'event' => 'auto_closed',
                'title' => 'Ticket automatiquement fermé',
                'description' => 'Ticket fermé automatiquement après 1 jour sans réponse du client.',
                'old_values' => ['status' => 'resolved'],
                'new_values' => ['status' => 'closed', 'closed_at' => now()->toIso8601String()],
            ]);

            SendTicketClosedEmailJob::dispatch($ticket->id);

            $count++;
        }

        $this->info("{$count} ticket(s) automatiquement fermé(s).");
    }
}
