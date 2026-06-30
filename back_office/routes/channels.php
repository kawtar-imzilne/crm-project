<?php

use App\Models\Conversation;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('conversations.{conversationId}', function ($user, $conversationId) {
    return $user->conversations()->where('conversation_id', $conversationId)->exists();
});

Broadcast::channel('user.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});

Broadcast::channel('online-global', function ($user) {
    return [
        'id' => $user->id,
        'name' => $user->name,
        'is_online' => $user->is_online,
    ];
});

Broadcast::channel('emails.global', function ($user) {
    return in_array($user->role, ['admin', 'support', 'sales']);
});
