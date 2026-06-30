<?php

use App\Providers\EventServiceProvider;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider;

return Application::configure(basePath: dirname(__DIR__))
    ->withProviders([
        EventServiceProvider::class,
        LaravelServiceProvider::class,
    ])
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(\Illuminate\Http\Middleware\HandleCors::class);
        $middleware->alias([
            'auth' => \App\Http\Middleware\ApiAuthenticate::class,
            'locale' => \App\Http\Middleware\SetUserLocale::class,
            'permission' => \App\Http\Middleware\CheckPermission::class,
        ]);
    })
    ->withSchedule(function ($schedule) {
        $schedule->command('invoices:check-overdue')->dailyAt('08:00');
        $schedule->command('subscriptions:generate-invoices')->dailyAt('07:00');
        $schedule->command('subscriptions:renew')->dailyAt('06:00');
        $schedule->command('tickets:auto-close-resolved')->hourly();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
    
