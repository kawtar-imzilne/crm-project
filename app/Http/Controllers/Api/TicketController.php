<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketNoteRequest;
use App\Http\Requests\StoreTicketReplyRequest;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Models\Ticket;
use App\Services\TicketService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TicketController extends Controller
{
    public function __construct(protected TicketService $tickets)
    {
    }

    public function index(Request $request)
    {
        Gate::authorize('viewAny', Ticket::class);

        $page = (int) $request->integer('page', 1);
        $perPage = (int) $request->integer('per_page', 10);

        $tickets = $this->tickets->paginate($request->all(), $perPage);

        $statsQuery = Ticket::query();
        if (auth()->user()->role === 'support') {
            $statsQuery->where(function ($q) {
                $q->where('assigned_agent_id', auth()->id())->orWhere('created_by', auth()->id());
            });
        }

        $stats = [
            'total' => $statsQuery->count(),
            'open' => (clone $statsQuery)->where('status', 'open')->count(),
            'in_progress' => (clone $statsQuery)->where('status', 'in_progress')->count(),
            'resolved' => (clone $statsQuery)->where('status', 'resolved')->count(),
            'closed' => (clone $statsQuery)->where('status', 'closed')->count(),
        ];

        return response()->json([
            'data' => $tickets->items(),
            'meta' => [
                'current_page' => $tickets->currentPage(),
                'last_page' => $tickets->lastPage(),
                'per_page' => $tickets->perPage(),
                'total' => $tickets->total(),
            ],
            'stats' => $stats,
        ]);
    }

    public function store(StoreTicketRequest $request)
    {
        Gate::authorize('create', Ticket::class);

        $ticket = $this->tickets->create($request->validated(), auth()->user());

        return response()->json($ticket, 201);
    }

    public function show(Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        return response()->json($ticket->load([
            'client', 'creator', 'assignedAgent', 'resolver', 'categoryModel',
            'messages.sender', 'messages.attachments', 'attachments', 'histories.actor', 'latestMessage',
        ]));
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket)
    {
        Gate::authorize('update', $ticket);

        $updated = $this->tickets->update($ticket, $request->validated(), auth()->user());

        return response()->json($updated);
    }

    public function destroy(Ticket $ticket)
    {
        Gate::authorize('delete', $ticket);

        $ticket->delete();

        return response()->json(['message' => 'Ticket supprimé']);
    }

    public function recent(Request $request)
    {
        Gate::authorize('viewAny', Ticket::class);

        $query = Ticket::with(['client', 'assignedAgent', 'latestMessage'])->latest();

        if (auth()->user()->role === 'support') {
            $query->where(function ($q) {
                $q->where('assigned_agent_id', auth()->id())->orWhere('created_by', auth()->id());
            });
        }

        return response()->json([
            'data' => $query
                ->limit($request->integer('limit', 5))
                ->get(),
        ]);
    }

    public function stats()
    {
        Gate::authorize('viewAny', Ticket::class);

        $query = Ticket::query();

        if (auth()->user()->role === 'support') {
            $query->where(function ($q) {
                $q->where('assigned_agent_id', auth()->id())->orWhere('created_by', auth()->id());
            });
        }

        return response()->json([
            'total' => $query->count(),
            'open' => (clone $query)->where('status', 'open')->count(),
            'in_progress' => (clone $query)->where('status', 'in_progress')->count(),
            'resolved' => (clone $query)->where('status', 'resolved')->count(),
            'closed' => (clone $query)->where('status', 'closed')->count(),
            'my_tickets' => Ticket::where('created_by', auth()->id())->count(),
        ]);
    }

    public function updateStatus(Request $request, Ticket $ticket)
    {
        Gate::authorize('update', $ticket);

        $data = $request->validate([
            'status' => ['required', 'in:open,in_progress,waiting_for_customer,resolved,closed'],
        ]);

        return response()->json($this->tickets->update($ticket, $data, auth()->user()));
    }

    public function addMessage(StoreTicketNoteRequest $request, Ticket $ticket)
    {
        Gate::authorize('note', $ticket);

        $message = $this->tickets->addInternalNote($ticket, $request->validated(), auth()->user());

        return response()->json($message, 201);
    }

    public function addReply(StoreTicketReplyRequest $request, Ticket $ticket)
    {
        Gate::authorize('reply', $ticket);

        $message = $this->tickets->addReply($ticket, $request->validated(), auth()->user());

        return response()->json($message, 201);
    }

    public function sendSolution(StoreTicketReplyRequest $request, Ticket $ticket)
    {
        Gate::authorize('reply', $ticket);

        $message = $this->tickets->addReply($ticket, $request->validated(), auth()->user());

        return response()->json([
            'message' => 'Solution envoyée par email au client',
            'ticket' => $ticket->fresh(['client', 'assignedTo', 'messages', 'histories']),
            'reply' => $message,
        ]);
    }

    public function timeline(Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        return response()->json([
            'messages' => $ticket->messages()->with(['sender', 'attachments'])->latest()->get(),
            'histories' => $ticket->histories()->with('actor')->latest()->get(),
            'attachments' => $ticket->attachments()->latest()->get(),
        ]);
    }

    public function attach(Request $request, Ticket $ticket)
    {
        Gate::authorize('update', $ticket);

        $data = $request->validate([
            'attachments' => ['required', 'array'],
            'attachments.*' => ['file', 'max:10240'],
        ]);

        $stored = $this->tickets->attachFiles($ticket, $data['attachments'], auth()->user());

        return response()->json(['data' => $stored], 201);
    }
}
