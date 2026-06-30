<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Email;
use App\Models\Ticket;
use App\Models\Client;
use App\Services\EmailService;
use App\Events\EmailSent;
use App\Events\EmailReceived;
use App\Events\EmailReadStatusChanged;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;

class EmailController extends Controller
{
    public function __construct(protected EmailService $emailService)
    {
    }

    public function inbox(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        Gate::authorize('viewAny', Email::class);

        $emails = $this->emailService->getInbox($user, $request->all(), (int) $request->integer('per_page', 20));

        return response()->json([
            'data' => $emails->items(),
            'meta' => [
                'current_page' => $emails->currentPage(),
                'last_page' => $emails->lastPage(),
                'per_page' => $emails->perPage(),
                'total' => $emails->total(),
            ],
            'unread_count' => $this->emailService->countUnread($user),
        ]);
    }

    public function sent(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        Gate::authorize('viewAny', Email::class);

        $emails = $this->emailService->getSentEmails($user, $request->all(), (int) $request->integer('per_page', 20));

        return response()->json([
            'data' => $emails->items(),
            'meta' => [
                'current_page' => $emails->currentPage(),
                'last_page' => $emails->lastPage(),
                'per_page' => $emails->perPage(),
                'total' => $emails->total(),
            ],
        ]);
    }

    public function show(Email $email)
    {
        Gate::authorize('view', $email);

        if (!$email->is_read && $email->direction === 'incoming') {
            $this->emailService->markAsRead($email);
            broadcast(new EmailReadStatusChanged($email));
        }

        return response()->json($email->load(['ticket', 'sentBy']));
    }

    public function sendEmail(Request $request, Ticket $ticket)
    {
        Gate::authorize('reply', $ticket);

        $data = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
        ]);

        $files = $request->hasFile('attachments') ? $request->file('attachments') : [];

        $email = $this->emailService->sendEmail(
            $ticket,
            $data['subject'],
            $data['body'],
            auth()->user(),
            $files
        );

        broadcast(new EmailSent($email, auth()->user()));

        return response()->json($email, 201);
    }

    public function sendDirect(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $data = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'receiver_email' => ['required', 'email', 'max:255'],
        ]);

        $files = $request->hasFile('attachments') ? $request->file('attachments') : [];

        $client = Client::where('contact_email', $data['receiver_email'])->first();
        if (!$client) {
            $client = Client::create([
                'contact_email' => $data['receiver_email'],
                'name' => explode('@', $data['receiver_email'])[0],
                'status' => 'active',
            ]);
        }

        $ticket = Ticket::create([
            'client_id' => $client->id,
            'client_email' => $data['receiver_email'],
            'subject' => $data['subject'],
            'description' => $data['body'],
            'source' => 'email',
            'status' => 'open',
            'created_by' => $user->id,
            'created_by_type' => $user->role ?? 'user',
        ]);

        $email = $this->emailService->sendEmail(
            $ticket,
            $data['subject'],
            $data['body'],
            $user,
            $files
        );

        broadcast(new EmailSent($email, $user));

        return response()->json($email, 201);
    }

    public function markAsRead(Email $email)
    {
        Gate::authorize('update', $email);

        $this->emailService->markAsRead($email);
        broadcast(new EmailReadStatusChanged($email));

        return response()->json(['message' => 'Email marked as read']);
    }

    public function markAsUnread(Email $email)
    {
        Gate::authorize('update', $email);

        $this->emailService->markAsUnread($email);
        broadcast(new EmailReadStatusChanged($email));

        return response()->json(['message' => 'Email marked as unread']);
    }

    public function updateStatus(Request $request, Email $email)
    {
        Gate::authorize('update', $email);

        $data = $request->validate([
            'status' => ['required', 'string', 'in:unread,read,answered,pending,archived'],
        ]);

        $email = $this->emailService->updateStatus($email, $data['status']);
        broadcast(new EmailReadStatusChanged($email));

        return response()->json($email->load(['ticket', 'sentBy']));
    }

    public function unreadCount()
    {
        $user = auth()->user();
        return response()->json([
            'unread_count' => $user ? $this->emailService->countUnread($user) : 0,
        ]);
    }

    public function statusCounts()
    {
        $user = auth()->user();
        $statuses = ['unread', 'read', 'answered', 'pending', 'archived'];
        $counts = [];

        foreach ($statuses as $status) {
            $counts[$status] = $user ? $this->emailService->countByStatus($user, $status) : 0;
        }

        return response()->json($counts);
    }

    public function ticketEmails(Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        return response()->json([
            'data' => $this->emailService->getTicketEmails($ticket),
        ]);
    }

    public function sync()
    {
        Gate::authorize('sync', Email::class);

        \App\Jobs\SyncGmailInboxJob::dispatch();

        return response()->json(['message' => 'Email sync started']);
    }
}
