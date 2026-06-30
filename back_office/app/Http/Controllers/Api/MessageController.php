<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Events\MessageStatusUpdated;
use App\Events\NewMessageNotification;
use App\Http\Controllers\Controller;
use App\Http\Resources\MessageResource;
use App\Models\Attachment;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MessageController extends Controller
{
    public function index(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $pivot = $conversation->allParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $query = $conversation->messages()->with(['sender', 'attachments']);

        if ($pivot->deleted_at) {
            $query->where('created_at', '<=', $pivot->deleted_at);
        }

        $messages = $query->orderByDesc('created_at')->paginate(50);

        $messages->where('sender_id', '!=', $user->id)
            ->where('status', 'sent')
            ->each(function ($msg) {
                $msg->markDelivered();
                broadcast(new MessageStatusUpdated($msg))->toOthers();
            });

        return response()->json([
            'success' => true,
            'data' => MessageResource::collection($messages),
            'pagination' => [
                'total' => $messages->total(),
                'per_page' => $messages->perPage(),
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
            ],
        ]);
    }

    public function store(Request $request, Conversation $conversation): JsonResponse
    {
        $authUser = $request->user();
        $pivot = $conversation->activeParticipants()->where('user_id', $authUser->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        $request->validate([
            'message' => 'nullable|string|max:10000',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:102400|mimes:jpg,jpeg,png,gif,webp,mp4,webm,ogg,mp3,wav,aac,pdf,doc,docx,xls,xlsx,zip,rar,txt,csv',
        ]);

        if (!$request->message && !$request->hasFile('attachments')) {
            return response()->json(['success' => false, 'message' => 'Message or attachment required.'], 422);
        }

        $message = $conversation->messages()->create([
            'sender_id' => $authUser->id,
            'message' => $request->message ?? '',
            'status' => 'sent',
            'sent_at' => now(),
            'created_by' => $authUser->id,
        ]);

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $originalName = $file->getClientOriginalName();
                $mime = $file->getMimeType();
                $size = $file->getSize();

                $type = $this->classifyFileType($mime);

                $path = $file->store('attachments/' . $conversation->id, 'public');

                Attachment::create([
                    'message_id' => $message->id,
                    'file_name' => $originalName,
                    'file_path' => $path,
                    'file_type' => $type,
                    'mime_type' => $mime,
                    'file_size' => $size,
                ]);
            }
        }

        $message->load(['sender', 'attachments']);

        broadcast(new MessageSent($message))->toOthers();
        broadcast(new NewMessageNotification($message, $conversation));

        return response()->json([
            'success' => true,
            'data' => new MessageResource($message),
            'message' => 'Message sent.',
        ], 201);
    }

    public function markAsRead(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $user = $request->user();
        $pivot = $conversation->activeParticipants()->where('user_id', $user->id)->first();

        if (!$pivot) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], 403);
        }

        if ($message->conversation_id !== $conversation->id) {
            return response()->json(['success' => false, 'message' => 'Invalid.'], 422);
        }

        $message->markRead();
        broadcast(new MessageStatusUpdated($message))->toOthers();

        return response()->json([
            'success' => true,
            'message' => 'Message read.',
        ]);
    }

    private function classifyFileType(string $mime): string
    {
        if (str_starts_with($mime, 'image/')) return 'image';
        if (str_starts_with($mime, 'video/')) return 'video';
        if (str_starts_with($mime, 'audio/')) return 'audio';
        return 'document';
    }
}
