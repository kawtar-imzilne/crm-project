<?php

namespace App\Providers;

use App\Events\EmailReceived;
use App\Events\TicketCreated;
use App\Events\TicketMessageCreated;
use App\Events\TicketUpdated;
use App\Events\LeadActivityCreated;
use App\Listeners\HandleEmailReceived;
use App\Listeners\NotifyTicketParticipants;
use App\Listeners\RecordTicketHistory;
use App\Listeners\SendLeadActivityNotification;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    /**
     * The event listener mappings for the application.
     *
     * @var array<class-string, array<int, class-string>>
     */
    protected $listen = [
        LeadActivityCreated::class => [
            SendLeadActivityNotification::class,
        ],
        TicketCreated::class => [
            RecordTicketHistory::class,
            NotifyTicketParticipants::class,
        ],
        TicketUpdated::class => [
            RecordTicketHistory::class,
            NotifyTicketParticipants::class,
        ],
        TicketMessageCreated::class => [
            RecordTicketHistory::class,
            NotifyTicketParticipants::class,
        ],
        EmailReceived::class => [
            HandleEmailReceived::class,
        ],
    ];
}
