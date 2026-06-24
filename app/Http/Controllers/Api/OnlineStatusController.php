<?php

namespace App\Http\Controllers\Api;

use App\Events\UserOnlineStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OnlineStatusController extends Controller
{
    public function heartbeat(Request $request): JsonResponse
    {
        $user = $request->user();
        $wasOffline = !$user->is_online;

        $user->update([
            'is_online' => true,
            'last_seen_at' => now(),
        ]);

        if ($wasOffline) {
            broadcast(new UserOnlineStatus($user, true));
        }

        return response()->json(['success' => true]);
    }

    public function goOffline(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->update([
            'is_online' => false,
            'last_seen_at' => now(),
        ]);

        broadcast(new UserOnlineStatus($user, false));

        return response()->json(['success' => true]);
    }
}
