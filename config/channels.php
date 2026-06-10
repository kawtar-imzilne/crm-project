<?php

use App\Models\Conversation;
use App\Models\User;

return [
    'private-conversations.{conversationId}' => function (User $user, $conversationId) {
        return $user->conversations()->where('conversation_id', $conversationId)->exists();
    },
];
