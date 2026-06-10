<?php

namespace App\Events;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;

class TicketMessageCreated
{
    public function __construct(public Ticket $ticket, public TicketMessage $message, public ?User $actor = null)
    {
    }
}
