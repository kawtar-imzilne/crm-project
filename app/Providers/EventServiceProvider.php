<?php

namespace App\Providers;

use App\Events\LeadActivityCreated;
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
    ];
}
