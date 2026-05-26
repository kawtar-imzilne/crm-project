<?php

namespace App\Listeners;

use App\Events\LeadActivityCreated;
use App\Mail\LeadActivityNotificationMail;
use Illuminate\Support\Facades\Mail;

class SendLeadActivityNotification
{
    private const NOTIFIABLE_ACTIVITY_TYPES = [
        'meeting',
        'call',
        'task',
        'reminder',
        'email',
    ];

    public function handle(LeadActivityCreated $event): void
    {
        $activity = $event->activity;
        $recipient = $activity->lead?->contact_email;

        if (! $recipient || ! in_array($activity->type, self::NOTIFIABLE_ACTIVITY_TYPES, true)) {
            return;
        }

        try {
            Mail::to($recipient)
                ->queue(new LeadActivityNotificationMail($activity));
        } catch (\Throwable $exception) {
            logger()->error('Lead activity email failed', [
                'activity_id' => $activity->id,
                'lead_id' => $activity->lead_id,
                'email' => $recipient,
                'type' => $activity->type,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
