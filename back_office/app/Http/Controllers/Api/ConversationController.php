<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageStatusUpdated;
use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use App\Services\ConversationPdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $conversationIds = DB::table('conversation_user')
            ->where('user_id', $user->id)
            ->whereNull('deleted_at')
            ->pluck('conversation_id');

        $conversations = Conversation::whereIn('id', $conversationIds)
            ->with(['activeParticipants', 'lastMessage.sender'])
            ->withCount(['messages as unread_count' => function ($q) use ($user) {
                $q->where('sender_id', '!=', $user->id)
                  ->where(function ($sub) use ($user) {
                      $sub->whereNull('conversation_user.last_read_at')
                          ->orWhereRaw('messages.created_at > conversation_user.last_read_at');
                  });
            }])
            ->join('conversation_user', function ($join) use ($user) {
                $join->on('conversations.id', '=', 'conversation_user.conversation_id')
                    ->where('conversation_user.user_id', '=', $user->id)
                    ->whereNull('conversation_user.deleted_at');
            })
            ->select('conversations.*', 'conversation_user.last_read_at', 'conversation_user.deleted_at')
            ->orderByDesc(
                Message::select('created_at')
                    ->whereColumn('conversation_id', 'conversations.id')
                    ->latest()
                    ->take(1)
            )
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => ConversationResource::collection($conversations),
            'pagination' => [
                'total' => $conversations->total(),
                'per_page' => $conversations->perPage(),
                'current_page' => $conversations->currentPage(),
                'last_page' => $conversations->lastPage(),
            ],
        ]);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        $count = DB::table('messages')
            ->join('conversation_user', function ($join) use ($user) {
                $join->on('messages.conversation_id', '=', 'conversation_user.conversation_id')
                    ->where('conversation_user.user_id', '=', $user->id)
                    ->whereNull('conversation_user.deleted_at');
            })
            ->where('messages.sender_id', '!=', $user->id)
            ->where(function ($q) {
                $q->whereNull('conversation_user.last_read_at')
                  ->orWhereRaw('messages.created_at > conversation_user.last_read_at');
            })
            ->count();

        return response()->json([
            'success' => true,
            'data' => ['unread_count' => $count],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
            'name' => 'nullable|string|max:255',
        ]);

        $authUser = $request->user();
        $userIds = $request->user_ids;

        if (in_array($authUser->id, $userIds)) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot start conversation with yourself.',
            ], 422);
        }

        $isGroup = count($userIds) > 1;

        if (!$isGroup) {
            $targetId = $userIds[0];
            $existing = $authUser->conversations()
                ->where('type', 'direct')
                ->whereHas('activeParticipants', fn($q) => $q->where('user_id', $targetId))
                ->first();

            if ($existing) {
                $existing->activeParticipants()->updateExistingPivot($authUser->id, ['deleted_at' => null]);
                return response()->json([
                    'success' => true,
                    'data' => new ConversationResource($existing->load(['activeParticipants', 'lastMessage.sender'])),
                    'message' => 'Conversation restored.',
                ]);
            }
        }

        $conversation = DB::transaction(function () use ($authUser, $userIds, $request, $isGroup) {
            $conv = Conversation::create([
                'type' => $isGroup ? 'group' : 'direct',
                'name' => $isGroup ? ($request->name ?? 'Groupe') : null,
                'created_by' => $authUser->id,
            ]);

            $allIds = array_merge([$authUser->id], $userIds);
            $pivotData = [];
            foreach ($allIds as $uid) {
                $pivotData[$uid] = ['last_read_at' => now()];
            }
            $conv->allParticipants()->attach($pivotData);

            return $conv;
        });

        $conversation->load(['activeParticipants', 'lastMessage.sender']);

        return response()->json([
            'success' => true,
            'data' => new ConversationResource($conversation),
            'message' => $isGroup ? 'Group created.' : 'Conversation created.',
        ], 201);
    }

    public function show(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $conversation->load(['activeParticipants', 'lastMessage.sender']);

        return response()->json([
            'success' => true,
            'data' => new ConversationResource($conversation),
        ]);
    }

    public function destroy(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $conversation->allParticipants()->updateExistingPivot($user->id, [
            'deleted_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Conversation hidden.',
        ]);
    }

    public function markAsRead(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $conversation->allParticipants()->updateExistingPivot($user->id, [
            'last_read_at' => now(),
        ]);

        Message::where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $user->id)
            ->where('status', 'sent')
            ->get()
            ->each(function ($msg) {
                $msg->update(['status' => 'delivered']);
                broadcast(new MessageStatusUpdated($msg))->toOthers();
            });

        return response()->json([
            'success' => true,
            'message' => 'Marked as read.',
        ]);
    }

    public function addParticipants(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();

        if ($conversation->created_by !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Only the creator can add participants.'], 403);
        }

        $request->validate([
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
        ]);

        $existingIds = $conversation->allParticipants->pluck('id')->toArray();

        foreach ($request->user_ids as $uid) {
            if (!in_array($uid, $existingIds)) {
                $conversation->allParticipants()->attach($uid, ['last_read_at' => now()]);
            } else {
                $conversation->allParticipants()->updateExistingPivot($uid, ['deleted_at' => null, 'last_read_at' => now()]);
            }
        }

        $conversation->load(['activeParticipants', 'lastMessage.sender']);

        return response()->json([
            'success' => true,
            'data' => new ConversationResource($conversation),
            'message' => 'Participants added.',
        ]);
    }

    public function removeParticipant(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();

        if ($conversation->created_by !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Only the creator can remove participants.'], 403);
        }

        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $targetId = $request->user_id;

        if ($targetId === $conversation->created_by) {
            return response()->json(['success' => false, 'message' => 'Cannot remove the creator.'], 422);
        }

        $conversation->allParticipants()->updateExistingPivot($targetId, [
            'deleted_at' => now(),
        ]);

        $conversation->load(['activeParticipants', 'lastMessage.sender']);

        return response()->json([
            'success' => true,
            'data' => new ConversationResource($conversation),
            'message' => 'Participant removed.',
        ]);
    }

    public function exportConversationPdf(Request $request, Conversation $conversation)
    {
        $user = $request->user();

        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $pdfService = app(ConversationPdfService::class);
        $pdf = $pdfService->generatePdf($conversation, $user);

        $filename = 'conversation_' . $conversation->id . '_' . now()->format('YmdHis') . '.pdf';
        return $pdf->download($filename);
    }

    public function exportConversation(Request $request, Conversation $conversation)
    {
        $user = $request->user();

        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $conversation->load(['activeParticipants', 'messages.sender']);

        $lines = [];
        $lines[] = strtoupper(__('messaging.title')) . "\n";
        $lines[] = str_repeat('=', 50) . "\n\n";

        $name = $conversation->type === 'group'
            ? ($conversation->name ?? __('messaging.group'))
            : ($conversation->activeParticipants->firstWhere('id', '!=', $user->id)?->name ?? __('messaging.user'));

        $lines[] = __('messaging.conversation_with') . ': ' . $name . "\n";
        $lines[] = __('common.date') . ': ' . now()->format('d/m/Y H:i') . "\n";
        $lines[] = str_repeat('-', 50) . "\n\n";

        foreach ($conversation->messages as $msg) {
            $sender = $msg->sender->name ?? __('messaging.user');
            $date = $msg->created_at ? $msg->created_at->format('d/m/Y H:i') : '';
            $lines[] = "[$date] $sender:\n";
            $lines[] = $msg->message . "\n\n";
        }

        $lines[] = str_repeat('-', 50) . "\n";
        $lines[] = __('messaging.end_of_conversation') . "\n";

        $content = implode('', $lines);
        $filename = 'conversation-' . $conversation->id . '-' . now()->format('YmdHis') . '.txt';

        return response($content, 200, [
            'Content-Type' => 'text/plain; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }

    public function update(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();

        if ($conversation->created_by !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Only the creator can update the group.'], 403);
        }

        $request->validate([
            'name' => 'sometimes|string|max:255',
        ]);

        if ($request->has('name')) {
            $conversation->update(['name' => $request->name]);
        }

        $conversation->load(['activeParticipants', 'lastMessage.sender']);

        return response()->json([
            'success' => true,
            'data' => new ConversationResource($conversation),
            'message' => 'Group updated.',
        ]);
    }
}
