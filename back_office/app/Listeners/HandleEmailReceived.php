<?php

namespace App\Listeners;

use App\Events\EmailReceived;
use App\Services\EmailNotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;

class HandleEmailReceived implements ShouldQueue
{
    public function __construct(protected EmailNotificationService $notificationService)
    {
    }

    public function handle(EmailReceived $event): void
    {
        $this->notificationService->notifyNewEmail($event->email);
    }
}
