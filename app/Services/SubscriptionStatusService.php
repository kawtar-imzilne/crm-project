<?php

namespace App\Services;

use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Models\SubscriptionHistory;
use Carbon\Carbon;

class SubscriptionStatusService
{
    public function canTransition(?string $from, string $to): bool
    {
        $allowed = [
            SubscriptionStatus::Pending->value => [
                SubscriptionStatus::Active->value,
                SubscriptionStatus::Suspended->value,
                SubscriptionStatus::Cancelled->value,
            ],
            SubscriptionStatus::Active->value => [
                SubscriptionStatus::Suspended->value,
                SubscriptionStatus::Expired->value,
                SubscriptionStatus::Cancelled->value,
            ],
            SubscriptionStatus::Suspended->value => [
                SubscriptionStatus::Active->value,
                SubscriptionStatus::Cancelled->value,
                SubscriptionStatus::Expired->value,
            ],
            SubscriptionStatus::Expired->value => [
                SubscriptionStatus::Active->value,
                SubscriptionStatus::Cancelled->value,
            ],
            SubscriptionStatus::Cancelled->value => [],
        ];

        if ($from === null) {
            $from = SubscriptionStatus::Pending->value;
        }

        return in_array($to, $allowed[$from] ?? []);
    }

    public function transition(Subscription $subscription, string $newStatus, ?string $reason = null): Subscription
    {
        $oldStatus = $subscription->status;

        if (!$this->canTransition($oldStatus, $newStatus)) {
            throw new \InvalidArgumentException(
                "Cannot transition from '{$oldStatus}' to '{$newStatus}'"
            );
        }

        $subscription->status = $newStatus;

        if ($newStatus === SubscriptionStatus::Cancelled->value) {
            $subscription->next_invoice_date = null;
        }

        $subscription->save();

        SubscriptionHistory::create([
            'subscription_id' => $subscription->id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_at' => now(),
            'reason' => $reason,
        ]);

        return $subscription->fresh();
    }

    public function checkExpired(Subscription $subscription): bool
    {
        if ($subscription->end_date && Carbon::parse($subscription->end_date)->isPast()) {
            if ($subscription->status !== SubscriptionStatus::Suspended->value) {
                $subscription->status = SubscriptionStatus::Expired->value;
                $subscription->saveQuietly();
                return true;
            }
        }
        return false;
    }

    public function autoExpire(): int
    {
        $count = 0;
        Subscription::whereNotIn('status', [
            SubscriptionStatus::Expired->value,
            SubscriptionStatus::Cancelled->value,
            SubscriptionStatus::Suspended->value,
        ])
            ->whereDate('end_date', '<', now())
            ->chunk(100, function ($subscriptions) use (&$count) {
                foreach ($subscriptions as $sub) {
                    $sub->status = SubscriptionStatus::Expired->value;
                    $sub->saveQuietly();
                    $count++;
                }
            });

        return $count;
    }
}
