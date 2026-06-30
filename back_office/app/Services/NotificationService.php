<?php

namespace App\Services;

use App\Models\Notification;
use Illuminate\Pagination\LengthAwarePaginator;

class NotificationService
{
    public function send(int $userId, string $title, string $message, string $type, ?string $relatedType = null, ?int $relatedId = null, array $data = []): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
            'data' => $data,
            'read_at' => null,
        ]);
    }

    public function sendUnique(int $userId, string $title, string $message, string $type, ?string $relatedType = null, ?int $relatedId = null, array $data = []): ?Notification
    {
        $query = Notification::where('user_id', $userId)->where('type', $type);

        if ($relatedType !== null) {
            $query->where('related_type', $relatedType);
        }

        if ($relatedId !== null) {
            $query->where('related_id', $relatedId);
        }

        if ($query->exists()) {
            return null;
        }

        return $this->send($userId, $title, $message, $type, $relatedType, $relatedId, $data);
    }

    public function getForUser(int $userId, int $perPage = 20): LengthAwarePaginator
    {
        return Notification::where('user_id', $userId)
            ->latest()
            ->paginate($perPage);
    }

    public function countUnread(int $userId): int
    {
        return Notification::where('user_id', $userId)
            ->whereNull('read_at')
            ->count();
    }

    public function markAsRead(Notification $notification): Notification
    {
        $notification->update(['read_at' => now()]);
        return $notification;
    }

    public function markAllAsRead(int $userId): int
    {
        return Notification::where('user_id', $userId)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
    }
}
