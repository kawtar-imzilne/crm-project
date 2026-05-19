<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(protected NotificationService $notifications)
    {
    }

    public function index(Request $request)
    {
        $userId = auth()->id();
        if (!$userId) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $notifications = $this->notifications->getForUser($userId, $request->input('per_page', 20));

        return NotificationResource::collection($notifications)->additional([
            'unread_count' => $this->notifications->countUnread($userId),
        ]);
    }

    public function markAsRead($id)
    {
        $notification = Notification::where('user_id', auth()->id())
            ->where('id', $id)
            ->firstOrFail();

        $this->notifications->markAsRead($notification);

        return response()->json(['message' => 'ok']);
    }

    public function markAllAsRead()
    {
        $this->notifications->markAllAsRead(auth()->id());

        return response()->json(['message' => 'ok']);
    }

    public function destroy($id)
    {
        $notification = Notification::where('user_id', auth()->id())
            ->where('id', $id)
            ->firstOrFail();
        $notification->delete();

        return response()->json(null, 204);
    }
}
