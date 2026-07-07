<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Mail\LeadActivityNotificationMail;
use App\Mail\LeadActivityCustomerMail;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;

class ActivityController extends Controller
{
    protected NotificationService $notifications;

    public function __construct(NotificationService $notifications)
    {
        $this->notifications = $notifications;
    }

    /**
     * GET /api/activities - Recuperer toutes les activites
     */
    public function index(Request $request)
    {
        $query = LeadActivity::with(['lead', 'user']);

        // Filter by type or date range
        if ($request->filter && $request->filter !== 'all') {
            if ($request->filter === 'upcoming') {
                $query->whereDate('due_date', '>', today());
            } elseif ($request->filter === 'today') {
                $query->whereDate('due_date', today());
            } else {
                $query->where('type', $request->filter);
            }
        }

        // Filter by status
        if ($request->status) {
            $query->where('status', $request->status);
        }

        if (auth()->check() && auth()->user()->role !== 'admin') {
            $query->ownedBy(auth()->user());
        }

        $activities = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'data' => $activities->items(),
            'current_page' => $activities->currentPage(),
            'last_page' => $activities->lastPage(),
            'total' => $activities->total(),
        ]);
    }

    /**
     * POST /api/activities - Creer une activite
     */
    public function store(Request $request)
    {
        if ($request->input('assigned_to') === '') {
            $request->merge(['assigned_to' => null]);
        }

        $validated = $request->validate([
            'lead_id' => 'nullable|exists:leads,id',
            'type' => 'required|in:call,email,meeting,note,task,reminder,videocall,proposal,demo',
            'subject' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'priority' => 'nullable|in:low,medium,high,urgent',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $activity = LeadActivity::create([
            'lead_id' => $validated['lead_id'] ?? null,
            'user_id' => auth()->id(),
            'type' => $validated['type'],
            'subject' => $validated['subject'] ?? $this->getDefaultSubject($validated['type']),
            'description' => $validated['description'] ?? null,
            'due_date' => $validated['due_date'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'status' => 'pending',
            'assigned_to' => $validated['assigned_to'] ?? null,
        ]);

        $activity->load(['lead', 'user', 'assignedTo']);

        try {
            if ($activity->lead && $activity->lead->contact_email) {
                Mail::to($activity->lead->contact_email)->queue(new LeadActivityCustomerMail($activity));
            }
            if ($activity->assignedTo) {
                Mail::to($activity->assignedTo->email)->queue(new LeadActivityNotificationMail($activity));
                $this->notifications->send(
                    $activity->assignedTo->id,
                    'Nouvelle activité assignée',
                    "Vous avez une nouvelle activité: {$activity->subject}",
                    'activity_assigned',
                    'activity',
                    $activity->id
                );
            }
            $this->notifications->send(
                auth()->id(),
                'Activité créée',
                "Vous avez créé l'activité: {$activity->subject}",
                'activity_created',
                'activity',
                $activity->id
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Activity mail failed: ' . $e->getMessage());
        }

        return response()->json($activity, 201);
    }

    /**
     * GET /api/activities/stats - Statistiques
     */
    public function stats()
    {
        $query = LeadActivity::query();

        if (auth()->check() && auth()->user()->role !== 'admin') {
            $query->ownedBy(auth()->user());
        }

        return response()->json([
            'total' => $query->count(),
            'completed_tasks' => (clone $query)->where('status', 'completed')->count(),
            'planned_meetings' => (clone $query)
                ->where('type', 'meeting')
                ->where('due_date', '>', now())
                ->where('status', 'pending')
                ->count(),
            'calls' => (clone $query)->where('type', 'call')->count(),
            'emails' => (clone $query)->where('type', 'email')->count(),
            'meetings' => (clone $query)->where('type', 'meeting')->count(),
            'tasks' => (clone $query)->where('type', 'task')->count(),
            'notes' => (clone $query)->where('type', 'note')->count(),
        ]);
    }

    /**
     * GET /api/activities/pending - Taches en attente
     */
    public function pending(Request $request)
    {
        $query = LeadActivity::with(['lead', 'user'])
            ->where('status', 'pending')
            ->whereIn('type', ['task', 'call', 'meeting']);

        if (auth()->check() && auth()->user()->role !== 'admin') {
            $query->ownedBy(auth()->user());
        }

        if ($request->filter === 'overdue') {
            $query->where('due_date', '<', now());
        } elseif ($request->filter === 'today') {
            $query->whereDate('due_date', today());
        } elseif ($request->filter === 'upcoming') {
            $query->whereDate('due_date', '>', today());
        }

        $tasks = $query->orderBy('due_date', 'asc')->get();

        return response()->json($tasks);
    }

    /**
     * GET /api/activities/calendar-events - Événements pour calendrier
     */
    public function calendarEvents(Request $request)
    {
        $query = LeadActivity::with(['lead', 'user'])
            ->whereNotNull('due_date');

        if ($request->boolean('today')) {
            $today = now()->startOfDay();
            $query->whereDate('due_date', $today);
        }

        if (auth()->check() && auth()->user()->role !== 'admin') {
            $query->ownedBy(auth()->user());
        }

        $activities = $query->orderBy('due_date', 'asc')->get();

        $events = $activities->map(function ($activity) {
            return [
                'id' => $activity->id,
                'title' => $activity->subject ?? ucfirst($activity->type),
                'start' => $activity->due_date ? $activity->due_date->format('Y-m-d H:i:s') : null,
                'type' => $activity->type,
                'status' => $activity->status,
                'lead_name' => $activity->lead?->name,
                'user_name' => $activity->user?->name,
                'backgroundColor' => $this->getEventColor($activity->type),
                'borderColor' => $this->getEventColor($activity->type),
            ];
        });

        return response()->json($events);
    }

    /**
     * PUT /api/activities/{id}/status - Mettre a jour le statut
     */
    public function updateStatus(Request $request, $id)
    {
        $activity = LeadActivity::findOrFail($id);

        if (auth()->check()) {
            if (auth()->user()->role !== 'admin' && $activity->user_id !== auth()->id()) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
        }

        $validated = $request->validate([
            'status' => 'required|in:pending,completed,cancelled',
        ]);

        $data = ['status' => $validated['status']];

        if ($validated['status'] === 'completed') {
            $data['completed_at'] = now();
        }

        $activity->update($data);

        return response()->json(['success' => true]);
    }

    /**
     * DELETE /api/activities/{id} - Supprimer une activite
     */
    public function destroy($id)
    {
        $activity = LeadActivity::findOrFail($id);

        if (auth()->check()) {
            if (auth()->user()->role !== 'admin' && $activity->user_id !== auth()->id()) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
        }

        $activity->delete();

        return response()->json(['success' => true]);
    }

    /**
     * GET /api/leads/{lead}/activities - Activites d'un lead specifique
     */
    public function leadActivities($leadId)
    {
        $authUser = auth()->user();
        $lead = Lead::when($authUser->role !== 'admin', fn($q) => $q->ownedBy($authUser))
            ->findOrFail($leadId);

        $activities = $lead->activities()
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($activities);
    }

    public function clientActivities($clientId)
    {
        $authUser = auth()->user();
        $client = \App\Models\Client::when($authUser->role !== 'admin', fn($q) => $q->where('created_by', $authUser->id))
            ->with('lead')->findOrFail($clientId);

        if (!$client->lead) {
            return response()->json([]);
        }

        $activities = $client->lead->activities()
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($activities);
    }

    private function getDefaultSubject($type)
    {
        $subjects = [
            'call' => 'Appel téléphonique',
            'email' => 'Email envoyé',
            'meeting' => 'Réunion',
            'note' => 'Note',
            'task' => 'Tâche',
            'reminder' => 'Rappel',
            'videocall' => 'Appel vidéo',
            'proposal' => 'Proposition commerciale',
            'demo' => 'Démonstration produit',
        ];

        return $subjects[$type] ?? 'Activité';
    }

    private function getEventColor($type)
    {
        return [
            'call' => '#3b82f6',
            'email' => '#06b6d4',
            'meeting' => '#eab308',
            'task' => '#ef4444',
            'note' => '#6b7280',
            'reminder' => '#8b5cf6',
            'videocall' => '#ec4899',
            'proposal' => '#6366f1',
            'demo' => '#10b981',
        ][$type] ?? '#6b7280';
    }
}
