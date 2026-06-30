<?php

namespace App\Jobs;

use App\Services\PubSubService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class PullGmailNotificationsJob implements ShouldQueue
{
    use Queueable;

    public function handle(PubSubService $pubSub): void
    {
        if (!$pubSub->isConfigured()) {
            return;
        }

        try {
            $notifications = $pubSub->pull();

            foreach ($notifications as $notification) {
                $emailAddress = $notification['emailAddress'] ?? null;
                $historyId = $notification['historyId'] ?? null;

                if ($emailAddress && $historyId) {
                    ProcessGmailPushNotificationJob::dispatch($emailAddress, $historyId);
                }
            }
        } catch (\Exception $e) {
            Log::error('PullGmailNotificationsJob failed: ' . $e->getMessage());
        }
    }
}
