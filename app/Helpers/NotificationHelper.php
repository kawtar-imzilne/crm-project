<?php

namespace App\Helpers;

use App\Models\Notification;

class NotificationHelper
{
    public static function send($userId, $title, $message, $type, $relatedType = null, $relatedId = null, $data = [])
    {
        return Notification::create([
            'user_id'      => $userId,
            'title'        => $title,
            'message'      => $message,
            'type'         => $type,
            'related_type' => $relatedType,
            'related_id'   => $relatedId,
            'data'         => $data,
            'read_at'      => null,
        ]);
    }
}