<?php

namespace App\Providers;

use App\Models\Email;
use App\Models\Lead;
use App\Models\Ticket;
use App\Observers\LeadObserver;
use App\Policies\EmailPolicy;
use App\Policies\TicketPolicy;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Lead::observe(LeadObserver::class);
        Gate::policy(Ticket::class, TicketPolicy::class);
        Gate::policy(Email::class, EmailPolicy::class);

        Gate::define('manage-ticket-categories', fn ($user) => in_array($user->role, ['admin', 'sales'], true));
    }
}
