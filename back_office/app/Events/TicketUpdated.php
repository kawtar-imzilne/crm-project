<?php

namespace App\Events;

use App\Models\Ticket;
use App\Models\User;

class TicketUpdated
{
    public function __construct(public Ticket $ticket, public ?User $actor = null, public array $changes = [])
    {
    }
}
