<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadSource;
use App\Models\Notification;
use App\Models\PipelineHistory;
use App\Models\PipelineLead;
use App\Models\PipelineStage;
use App\Models\Subscription;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Objective;
use App\Models\CalendarEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function team(Request $request)
    {
        $user = auth()->user();
        $isAdmin = $user->role === 'admin';
        $period = $request->query('period', 'year');
        $dateFrom = match ($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            default => now()->subYear(),
        };

        $users = $isAdmin
            ? User::select('id', 'nom', 'prenom', 'email', 'avatar_path')->get()
            : collect([$user]);
        $userIds = $users->pluck('id');

        // Bulk queries: 3 total instead of 7N
        $leadStats = Lead::selectRaw('assigned_to, COUNT(*) as total, SUM(status = "converted") as converted, SUM(status = "lost") as lost, SUM(CASE WHEN status = "converted" THEN potential_value ELSE 0 END) as revenue')
            ->whereIn('assigned_to', $userIds)
            ->where('created_at', '>=', $dateFrom)
            ->groupBy('assigned_to')
            ->get()
            ->keyBy('assigned_to');

        $activityStats = LeadActivity::selectRaw('COALESCE(user_id, assigned_to) as uid, COUNT(*) as completed, SUM(type = "meeting") as meetings, SUM(type = "call") as calls, SUM(type = "task") as tasks')
            ->where(function ($q) use ($userIds) {
                $q->whereIn('user_id', $userIds)->orWhereIn('assigned_to', $userIds);
            })
            ->where('created_at', '>=', $dateFrom)
            ->where('status', 'completed')
            ->groupBy('uid')
            ->get()
            ->keyBy('uid');

        $objectiveCounts = DB::table('objective_user')
            ->selectRaw('user_id, COUNT(*) as count')
            ->whereIn('user_id', $userIds)
            ->groupBy('user_id')
            ->pluck('count', 'user_id');

        $users = $users->map(function ($user) use ($leadStats, $activityStats, $objectiveCounts) {
            $leads = $leadStats->get($user->id);
            $activities = $activityStats->get($user->id);

            return [
                'id' => $user->id,
                'name' => trim($user->prenom.' '.$user->nom) ?: $user->email,
                'email' => $user->email,
                'avatar_path' => $user->avatar_path,
                'total_leads' => (int) ($leads->total ?? 0),
                'converted_leads' => (int) ($leads->converted ?? 0),
                'lost_leads' => (int) ($leads->lost ?? 0),
                'revenue' => round((float) ($leads->revenue ?? 0), 2),
                'activities_completed' => (int) ($activities->completed ?? 0),
                'objectives_count' => (int) ($objectiveCounts[$user->id] ?? 0),
                'activities_by_type' => [
                    'meetings' => (int) ($activities->meetings ?? 0),
                    'calls' => (int) ($activities->calls ?? 0),
                    'tasks' => (int) ($activities->tasks ?? 0),
                ],
            ];
        });

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function teamMember($id)
    {
        $authUser = auth()->user();
        if ($authUser->role !== 'admin' && (int) $id !== (int) $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $user = User::findOrFail($id);

        $leadsQuery = Lead::where('assigned_to', $user->id);
        $totalLeads = (clone $leadsQuery)->count();
        $converted = (clone $leadsQuery)->where('status', 'converted')->count();
        $lost = (clone $leadsQuery)->where('status', 'lost')->count();
        $revenue = (clone $leadsQuery)->where('status', 'converted')->sum('potential_value');

        $leadsByStatus = (clone $leadsQuery)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $activitiesQuery = LeadActivity::where(function ($q) use ($user) {
            $q->where('user_id', $user->id)->orWhere('assigned_to', $user->id);
        });

        $totalActivities = (clone $activitiesQuery)->count();
        $completedActivities = (clone $activitiesQuery)->where('status', 'completed')->count();
        $pendingActivities = (clone $activitiesQuery)->where('status', 'pending')->count();

        $activitiesByType = (clone $activitiesQuery)
            ->selectRaw('type, COUNT(*) as count')
            ->where('status', 'completed')
            ->groupBy('type')
            ->pluck('count', 'type');

        $objectives = DB::table('objective_user')
            ->join('objectives', 'objectives.id', '=', 'objective_user.objective_id')
            ->where('objective_user.user_id', $user->id)
            ->select('objectives.id', 'objectives.title', 'objectives.type', 'objectives.target_amount', 'objectives.current_amount', 'objectives.status', 'objectives.end_date')
            ->get()
            ->map(function ($obj) {
                $progress = $obj->target_amount > 0
                    ? min(round(($obj->current_amount / $obj->target_amount) * 100), 100)
                    : 0;

                return [
                    'id' => $obj->id,
                    'title' => $obj->title,
                    'type' => $obj->type,
                    'target_amount' => (float) $obj->target_amount,
                    'current_amount' => (float) $obj->current_amount,
                    'progress' => $progress,
                    'status' => $obj->status,
                    'end_date' => $obj->end_date,
                ];
            });

        $recentActivities = (clone $activitiesQuery)
            ->with(['lead:id,name'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($a) {
                return [
                    'id' => $a->id,
                    'type' => $a->type,
                    'subject' => $a->subject,
                    'status' => $a->status,
                    'due_date' => $a->due_date?->format('Y-m-d H:i'),
                    'lead_name' => $a->lead?->name,
                ];
            });

        $activityEvolution = (clone $activitiesQuery)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $recentLeads = (clone $leadsQuery)
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($l) {
                return [
                    'id' => $l->id,
                    'name' => $l->name,
                    'status' => $l->status,
                    'priority' => $l->priority,
                    'potential_value' => $l->potential_value,
                    'created_at' => $l->created_at->diffForHumans(),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => trim($user->prenom.' '.$user->nom) ?: $user->email,
                    'email' => $user->email,
                    'avatar_path' => $user->avatar_path,
                ],
                'kpis' => [
                    'total_leads' => $totalLeads,
                    'converted_leads' => $converted,
                    'lost_leads' => $lost,
                    'conversion_rate' => $totalLeads > 0 ? round(($converted / $totalLeads) * 100, 1) : 0,
                    'revenue' => round($revenue, 2),
                    'total_activities' => $totalActivities,
                    'completed_activities' => $completedActivities,
                    'pending_activities' => $pendingActivities,
                ],
                'leads_by_status' => collect(['new', 'contacted', 'negotiation', 'converted', 'lost'])
                    ->map(fn ($s) => ['status' => $s, 'count' => (int) ($leadsByStatus[$s] ?? 0)]),
                'activities_by_type' => [
                    'meetings' => (int) ($activitiesByType['meeting'] ?? 0),
                    'calls' => (int) ($activitiesByType['call'] ?? 0),
                    'tasks' => (int) ($activitiesByType['task'] ?? 0),
                ],
                'objectives' => $objectives,
                'recent_activities' => $recentActivities,
                'activity_evolution' => $activityEvolution,
                'recent_leads' => $recentLeads,
            ],
        ]);
    }

    public function stats(Request $request)
    {
        $userId = auth()->id();
        $period = $request->query('period', 'year');
        $type = $request->query('type', 'all');

        $cacheKey = 'dashboard.stats.' . $userId . '.' . $period . '.' . $type;
        if ($request->filled('date_from') && $request->filled('date_to')) {
            $cacheKey .= '.' . $request->date_from . '.' . $request->date_to;
        }

        $data = Cache::remember($cacheKey, 300, function () use ($request, $period, $type, $userId) {
            $user = auth()->user();
            $isAdmin = $user->role === 'admin';

            $dateFrom = match ($period) {
                'week' => now()->subWeek(),
                'month' => now()->subMonth(),
                default => now()->subYear(),
            };

        // ==================== KPI CARD 1: Leads ====================
        $leadBase = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user));
        $totalLeads = (clone $leadBase)->where('created_at', '>=', $dateFrom)->count();
        $convertedLeads = (clone $leadBase)->where('status', 'converted')->where('updated_at', '>=', $dateFrom)->count();
        $lostLeads = (clone $leadBase)->where('status', 'lost')->where('updated_at', '>=', $dateFrom)->count();
        $conversionRate = $totalLeads > 0 ? round(($convertedLeads / $totalLeads) * 100) : 0;

        // ==================== KPI CARD 2: Revenue ====================
        $invoiceBase = Invoice::when(!$isAdmin, fn($q) => $q->where('created_by', $user->id));
        $paidRevenue = (clone $invoiceBase)->where('status', 'paid')->where('created_at', '>=', $dateFrom)->sum('amount');
        $potentialRevenue = (clone $leadBase)->where('status', 'converted')->where('updated_at', '>=', $dateFrom)->sum('potential_value');
        $totalRevenue = $paidRevenue + $potentialRevenue;
        $totalLosses = (clone $leadBase)->where('status', 'lost')->where('updated_at', '>=', $dateFrom)->sum('potential_value');

        // ==================== GENERAL STATS ====================
        $clientBase = Client::when(!$isAdmin, fn($q) => $q->where('created_by', $user->id));
        $subscriptionBase = Subscription::when(!$isAdmin, fn($q) => $q->where('created_by', $user->id));
        $activityBase = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user));
        $totalClients = (clone $clientBase)->where('created_at', '>=', $dateFrom)->count();
        $activeSubscriptions = (clone $subscriptionBase)->where('status', 'active')->where('created_at', '>=', $dateFrom)->count();
        $subscriptionRevenue = (clone $subscriptionBase)->where('status', 'active')->where('created_at', '>=', $dateFrom)->with('items')->get()->sum('total_amount');
        $totalActivities = (clone $activityBase)->where('created_at', '>=', $dateFrom)->count();
        $pendingActivities = (clone $activityBase)->where('status', 'pending')->where('created_at', '>=', $dateFrom)->count();
        $upcomingActivities = (clone $activityBase)->where('status', 'pending')
            ->where('due_date', '>=', now())
            ->where('due_date', '<=', now()->addDays(7))
            ->count();

        // ==================== CHARTS ====================
        $leadsEvolutionQuery = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->selectRaw("DATE(created_at) as date, COUNT(*) as count");

        // Use custom date range if provided, otherwise fall back to period
        if ($request->filled('date_from') && $request->filled('date_to')) {
            $dateFromCustom = \Carbon\Carbon::parse($request->date_from)->startOfDay();
            $dateToCustom = \Carbon\Carbon::parse($request->date_to)->endOfDay();
            $leadsEvolutionQuery->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
        } else {
            $leadsEvolutionQuery->where('created_at', '>=', $dateFrom);
        }

        $leadsEvolution = $leadsEvolutionQuery
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->toArray();

        // ==================== REVENUE EVOLUTION ====================
        // Use same date range as KPI cards for consistency
        $chartDateFrom = $dateFrom;
        $monthsToShow = (int) $chartDateFrom->diffInMonths(now()) + 1;

        $invoiceRevenue = Invoice::when(!$isAdmin, fn($q) => $q->where('created_by', $user->id))
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, SUM(amount) as total")
            ->where('status', 'paid')
            ->where('created_at', '>=', $chartDateFrom)
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $convertedRevenue = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->where('status', 'converted')
            ->where('updated_at', '>=', $chartDateFrom)
            ->selectRaw("DATE_FORMAT(updated_at, '%Y-%m') as month, SUM(potential_value) as total")
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $lostRevenue = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->where('status', 'lost')
            ->where('updated_at', '>=', $chartDateFrom)
            ->selectRaw("DATE_FORMAT(updated_at, '%Y-%m') as month, SUM(potential_value) as total")
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $months = collect();
        for ($i = $monthsToShow - 1; $i >= 0; $i--) {
            $month = now()->subMonths($i)->format('Y-m');
            $revenue = (float) ($invoiceRevenue[$month] ?? 0) + (float) ($convertedRevenue[$month] ?? 0);
            $lost = (float) ($lostRevenue[$month] ?? 0);
            $months->push(['month' => $month, 'revenue' => round($revenue, 2), 'lost' => round($lost, 2)]);
        }
        $revenueEvolution = $months;

        // ==================== OBJECTIVES EVOLUTION (distributed targets) ====================
        $objectivesEvolution = collect();
        for ($i = $monthsToShow - 1; $i >= 0; $i--) {
            $month = now()->subMonths($i)->format('Y-m');
            $monthStart = now()->subMonths($i)->startOfMonth();
            $monthEnd = now()->subMonths($i)->endOfMonth();
            $activeObjectivesQuery = Objective::when(!$isAdmin, fn($q) => $q->ownedBy($user))
                ->where('start_date', '<=', $monthEnd)
                ->where('end_date', '>=', $monthStart);
            if ($type !== 'all') {
                $activeObjectivesQuery->where('type', $type);
            }
            $activeObjectives = $activeObjectivesQuery->get();

            $target = 0;
            foreach ($activeObjectives as $activeObj) {
                $objStart = \Carbon\Carbon::parse($activeObj->start_date);
                $objEnd = \Carbon\Carbon::parse($activeObj->end_date);
                $totalDays = max($objStart->diffInDays($objEnd) + 1, 1);
                $overlapStart = $monthStart->gt($objStart) ? $monthStart : $objStart;
                $overlapEnd = $monthEnd->lt($objEnd) ? $monthEnd : $objEnd;
                if ($overlapStart->lte($overlapEnd)) {
                    $overlapDays = $overlapStart->diffInDays($overlapEnd) + 1;
                    $target += ($overlapDays / $totalDays) * (float) $activeObj->target_amount;
                }
            }

            $current = $activeObjectives->sum('current_amount');
            $objectivesEvolution->push([
                'month' => $month,
                'target' => round((float) $target, 2),
                'current' => round((float) $current, 2),
            ]);
        }

        // ==================== OBJECTIVES LIST ====================
        $dashboardObjectives = Objective::with('users')
            ->when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->where(function ($q) use ($dateFrom) {
                $q->where('start_date', '>=', $dateFrom)
                  ->orWhere('end_date', '>=', $dateFrom);
            })
            ->when($type !== 'all', function ($q) use ($type) {
                $q->where('type', $type);
            })
            ->orderBy('start_date')
            ->get()
            ->map(function ($obj) {
                return [
                    'id' => $obj->id,
                    'title' => $obj->title,
                    'type' => $obj->type,
                    'status' => $obj->status,
                    'target_amount' => (float) $obj->target_amount,
                    'current_amount' => (float) $obj->current_amount,
                    'remaining' => max((float) $obj->target_amount - (float) $obj->current_amount, 0),
                    'progress' => $obj->target_amount > 0 ? round(($obj->current_amount / $obj->target_amount) * 100) : 0,
                    'start_date' => $obj->start_date?->format('Y-m-d'),
                    'end_date' => $obj->end_date?->format('Y-m-d'),
                    'assigned_to' => $obj->users->map(fn($u) => $u->name)->implode(', '),
                ];
            });

        // ==================== TOP SOURCES ====================
        $topSources = LeadSource::withCount(['leads' => function ($q) use ($dateFrom, $isAdmin, $user) {
            $q->where('created_at', '>=', $dateFrom);
            if (!$isAdmin) {
                $q->ownedBy($user);
            }
        }])
            ->having('leads_count', '>', 0)
            ->orderBy('leads_count', 'desc')
            ->get()
            ->map(fn($s) => ['name' => $s->name, 'count' => $s->leads_count]);

            // ==================== PIPELINE STATS ====================
            $pipelineLeadCounts = PipelineLead::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)))
                ->selectRaw('stage_id, COUNT(*) as count')
                ->groupBy('stage_id')
                ->pluck('count', 'stage_id');

        $statusToStage = ['new' => 'Nouveau', 'contacted' => 'Contacté', 'negotiation' => 'Négociation', 'converted' => 'Converti', 'lost' => 'Perdu'];
        $leadStatusCounts = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->selectRaw('status, COUNT(*) as count')
            ->where('created_at', '>=', $dateFrom)
            ->groupBy('status')
            ->pluck('count', 'status');

            $pipelineStages = PipelineStage::orderBy('position')->get();
            $pipelineStats = $pipelineStages->map(function ($stage) use ($pipelineLeadCounts, $leadStatusCounts, $statusToStage) {
                $count = (int) ($pipelineLeadCounts[$stage->id] ?? 0);
                if ($count === 0) {
                    $statusKey = array_search($stage->name, $statusToStage);
                    if ($statusKey !== false) {
                        $count = (int) ($leadStatusCounts[$statusKey] ?? 0);
                    }
                }

                return ['name' => $stage->name, 'count' => $count];
            });

            // ==================== PIPELINE TRANSITIONS (mouvements entre étapes) ====================
            $historyBase = PipelineHistory::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)));
            $pipelineTransitions = collect();
            $transitionPairs = [
                ['Nouveau', 'Contacté'],
                ['Contacté', 'Négociation'],
                ['Négociation', 'Converti'],
                ['Converti', 'Perdu'],
            ];
            foreach ($transitionPairs as [$fromName, $toName]) {
                $fromStage = $pipelineStages->firstWhere('name', $fromName);
                $toStage = $pipelineStages->firstWhere('name', $toName);
                if ($fromStage && $toStage) {
                    $count = (clone $historyBase)->where('from_stage_id', $fromStage->id)
                        ->where('to_stage_id', $toStage->id)
                        ->count();
                    $pipelineTransitions->push([
                        'from' => $fromName,
                        'to' => $toName,
                        'count' => $count,
                    ]);
                }
            }

            // ==================== LEADS BY STATUS (for pie chart) ====================
            $leadsByStatusData = collect(['new', 'contacted', 'negotiation', 'converted', 'lost'])
                ->map(function ($status) use ($leadStatusCounts) {
                    return [
                        'status' => $status,
                        'count' => (int) ($leadStatusCounts[$status] ?? 0),
                    ];
                });

            // ==================== TOP PERFORMERS ====================
            if (!$isAdmin) {
                $topPerformers = collect([
                    (object) [
                        'id' => $user->id,
                        'nom' => $user->nom,
                        'prenom' => $user->prenom,
                        'avatar_path' => $user->avatar_path,
                        'leads_count' => Lead::ownedBy($user)->where('created_at', '>=', $dateFrom)->count(),
                        'revenue' => Lead::ownedBy($user)->where('status', 'converted')->where('updated_at', '>=', $dateFrom)->sum('potential_value'),
                    ]
                ])->map(function ($u) {
                    return [
                        'id' => $u->id,
                        'name' => trim($u->prenom.' '.$u->nom),
                        'leads_count' => (int) $u->leads_count,
                        'revenue' => (float) $u->revenue,
                        'avatar_path' => $u->avatar_path,
                    ];
                });
            } else {
                $topPerformers = User::select('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                    ->selectRaw('COUNT(leads.id) as leads_count')
                    ->selectRaw('COALESCE(SUM(CASE WHEN leads.status = "converted" THEN leads.potential_value ELSE 0 END), 0) as revenue')
                    ->leftJoin('leads', 'users.id', '=', 'leads.assigned_to')
                    ->groupBy('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                    ->orderByDesc('revenue')
                    ->limit(5)
                    ->get()
                    ->map(function ($u) {
                        return [
                            'id' => $u->id,
                            'name' => trim($u->prenom.' '.$u->nom),
                            'leads_count' => (int) $u->leads_count,
                            'revenue' => (float) $u->revenue,
                            'avatar_path' => $u->avatar_path,
                        ];
                    });
            }

            // ==================== RECENT ACTIVITIES ====================
            $recentActivities = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
                ->with(['user', 'lead:id,name'])
                ->latest()
                ->take(10)
                ->get()
                ->map(function ($activity) {
                    return [
                        'id' => $activity->id,
                        'type' => $activity->type,
                        'subject' => $activity->subject,
                        'status' => $activity->status,
                        'due_date' => $activity->due_date?->format('Y-m-d H:i'),
                        'user' => $activity->user ? trim($activity->user->prenom.' '.$activity->user->nom) : null,
                        'lead_name' => $activity->lead?->name,
                    ];
                });

            // ==================== RECENT NOTIFICATIONS ====================
            $unreadNotifications = Notification::forUser($userId)->unread()->count();
            $recentNotifications = Notification::forUser($userId)
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($n) {
                    return [
                        'id' => $n->id,
                        'title' => $n->title,
                        'message' => $n->message,
                        'read' => $n->read_at !== null,
                        'created_at' => $n->created_at->diffForHumans(),
                    ];
                });

            // ==================== TICKETS STATS ====================
            $ticketsByStatus = Ticket::selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status');
            $openTickets = ($ticketsByStatus['open'] ?? 0) + ($ticketsByStatus['in_progress'] ?? 0);

            // ==================== RECENT LEADS ====================
            $recentLeads = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
                ->with('assignedTo:id,nom,prenom')
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($lead) {
                    return [
                        'id' => $lead->id,
                        'name' => $lead->name,
                        'status' => $lead->status,
                        'priority' => $lead->priority,
                        'potential_value' => $lead->potential_value,
                        'assigned_to' => $lead->assignedTo ? trim($lead->assignedTo->prenom.' '.$lead->assignedTo->nom) : null,
                        'created_at' => $lead->created_at->diffForHumans(),
                    ];
                });

            // ==================== UPCOMING DEADLINES ====================
            $upcomingDeadlines = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
                ->with(['lead:id,name', 'assignedTo:id,nom,prenom'])
                ->where('status', 'pending')
                ->where('due_date', '>=', now())
                ->where('due_date', '<=', now()->addDays(7))
                ->orderBy('due_date')
                ->take(5)
                ->get()
                ->map(function ($activity) {
                    return [
                        'id' => $activity->id,
                        'subject' => $activity->subject,
                        'type' => $activity->type,
                        'due_date' => $activity->due_date?->format('Y-m-d H:i'),
                        'lead_name' => $activity->lead?->name,
                        'assigned_to' => $activity->assignedTo ? trim($activity->assignedTo->prenom.' '.$activity->assignedTo->nom) : null,
                    ];
                });

        // ==================== PIPELINE TRANSITIONS (mouvements entre étapes) ====================
        $pipelineTransitions = collect();
        $transitionPairs = [
            ['Nouveau', 'Contacté'],
            ['Contacté', 'Négociation'],
            ['Négociation', 'Converti'],
            ['Converti', 'Perdu'],
        ];
            foreach ($transitionPairs as [$fromName, $toName]) {
                $fromStage = $pipelineStages->firstWhere('name', $fromName);
                $toStage = $pipelineStages->firstWhere('name', $toName);
                if ($fromStage && $toStage) {
                    $query = PipelineHistory::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)))
                        ->where('from_stage_id', $fromStage->id)
                        ->where('to_stage_id', $toStage->id);

                // Apply date filtering
                if ($request->filled('date_from') && $request->filled('date_to')) {
                    $dateFromCustom = \Carbon\Carbon::parse($request->date_from)->startOfDay();
                    $dateToCustom = \Carbon\Carbon::parse($request->date_to)->endOfDay();
                    $query->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
                } else {
                    $query->where('created_at', '>=', $dateFrom);
                }

                $count = $query->count();
                $pipelineTransitions->push([
                    'from' => $fromName,
                    'to' => $toName,
                    'count' => $count,
                ]);
            }
        }

        // ==================== CONVERSION FUNNEL (basé sur PipelineHistory) ====================
        $funnelStages = ['Nouveau', 'Contacté', 'Négociation', 'Converti'];
        $funnelData = [];
        $hasHistory = false;

        // 1. Nouveau = total leads créés dans la période
        $leadFunnelBase = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user));
        $nouveauCount = (clone $leadFunnelBase)->where('created_at', '>=', $dateFrom)->count();
        
        if ($request->filled('date_from') && $request->filled('date_to')) {
            $dateFromCustom = \Carbon\Carbon::parse($request->date_from)->startOfDay();
            $dateToCustom = \Carbon\Carbon::parse($request->date_to)->endOfDay();
            $nouveauCount = (clone $leadFunnelBase)->whereBetween('created_at', [$dateFromCustom, $dateToCustom])->count();
        }

        $funnelData[] = [
            'stage' => 'Nouveau',
            'count' => $nouveauCount,
            'converted_to_next' => 0,
            'conversion_rate' => 100,
            'lost' => 0,
        ];

        // 2-4. Pour chaque transition, compter depuis PipelineHistory
        // Pour chaque étage (hors Nouveau), on calcule :
        //   count           = transitions vers cet étage pendant la période
        //   converted_to_next = transitions de cet étage vers le suivant
        //   lost            = transitions de cet étage vers Perdu
        //   conversion_rate = transitions vers suivant / transitions vers cet étage
        foreach ($funnelStages as $i => $stageName) {
            if ($i === 0) continue; // Skip Nouveau
            
            $fromStage = $pipelineStages->firstWhere('name', $funnelStages[$i - 1]);
            $toStage = $pipelineStages->firstWhere('name', $stageName);
            
            if ($fromStage && $toStage) {
                // Count transitions from previous stage to this stage in period
                $funnelHistoryBase = PipelineHistory::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)));
                $query = (clone $funnelHistoryBase)->where('from_stage_id', $fromStage->id)
                    ->where('to_stage_id', $toStage->id);
                
                if ($request->filled('date_from') && $request->filled('date_to')) {
                    $query->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
                } else {
                    $query->where('created_at', '>=', $dateFrom);
                }
                
                $convertedCount = $query->count();
                if ($convertedCount > 0) $hasHistory = true;

                // Lost: transitions from this stage to Perdu in period
                $lostQuery = PipelineHistory::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)))
                    ->where('from_stage_id', $toStage->id);
                if ($request->filled('date_from') && $request->filled('date_to')) {
                    $lostQuery->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
                } else {
                    $lostQuery->where('created_at', '>=', $dateFrom);
                }
                $perduStage = $pipelineStages->firstWhere('name', 'Perdu');
                $lostCount = $perduStage
                    ? $lostQuery->where('to_stage_id', $perduStage->id)->count()
                    : 0;

                $funnelData[] = [
                    'stage' => $stageName,
                    'count' => $convertedCount,
                    'converted_to_next' => 0, // Updated after full loop
                    'conversion_rate' => 0,   // Calculated after full loop
                    'lost' => $lostCount,
                ];
            }
        }

        // Update converted_to_next for each stage
        foreach ($funnelStages as $i => $stageName) {
            if ($i === 0 || $i >= count($funnelData)) continue;
            $stage = &$funnelData[$i];
            $nextStageName = $funnelStages[$i + 1] ?? null;
            if ($nextStageName) {
                $nextFrom = $pipelineStages->firstWhere('name', $stageName);
                $nextTo = $pipelineStages->firstWhere('name', $nextStageName);
                if ($nextFrom && $nextTo) {
                    $nextQuery = PipelineHistory::when(!$isAdmin, fn($q) => $q->whereHas('lead', fn($lq) => $lq->ownedBy($user)))
                        ->where('from_stage_id', $nextFrom->id)
                        ->where('to_stage_id', $nextTo->id);
                    if ($request->filled('date_from') && $request->filled('date_to')) {
                        $nextQuery->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
                    } else {
                        $nextQuery->where('created_at', '>=', $dateFrom);
                    }
                    $stage['converted_to_next'] = $nextQuery->count();
                }
            }
        }

        // Calculate conversion_rate for each stage: converted_to_next / count
        foreach ($funnelData as &$stage) {
            if ($stage['count'] > 0) {
                $stage['conversion_rate'] = round(($stage['converted_to_next'] / $stage['count']) * 100);
            } else {
                $stage['conversion_rate'] = 0;
            }
        }

        // ==================== LEADS BY STATUS (for pie chart) ====================
        $leadsByStatusCounts = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->selectRaw("status, COUNT(*) as count")
            ->where('created_at', '>=', $dateFrom)
            ->groupBy('status')
            ->pluck('count', 'status');

        $leadsByStatusData = collect(['new', 'contacted', 'negotiation', 'converted', 'lost'])
            ->map(function ($status) use ($leadsByStatusCounts) {
                return [
                    'status' => $status,
                    'count' => (int) ($leadsByStatusCounts[$status] ?? 0),
                ];
            });

        // ==================== TOP PERFORMERS ====================
        if (!$isAdmin) {
            $topPerformers = collect([
                (object) [
                    'id' => $user->id,
                    'nom' => $user->nom,
                    'prenom' => $user->prenom,
                    'avatar_path' => $user->avatar_path,
                    'leads_count' => Lead::ownedBy($user)->where('created_at', '>=', $dateFrom)->count(),
                    'revenue' => Lead::ownedBy($user)->where('status', 'converted')->where('updated_at', '>=', $dateFrom)->sum('potential_value'),
                ]
            ])->map(function ($u) {
                return [
                    'id' => $u->id,
                    'name' => trim($u->prenom . ' ' . $u->nom),
                    'leads_count' => (int) $u->leads_count,
                    'revenue' => (float) $u->revenue,
                    'avatar_path' => $u->avatar_path,
                ];
            });
        } else {
            $topPerformers = User::select('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                ->selectRaw('COUNT(leads.id) as leads_count')
                ->selectRaw('COALESCE(SUM(CASE WHEN leads.status = "converted" THEN leads.potential_value ELSE 0 END), 0) as revenue')
                ->leftJoin('leads', function ($join) use ($dateFrom) {
                    $join->on('users.id', '=', 'leads.assigned_to')
                        ->where('leads.created_at', '>=', $dateFrom);
                })
                ->groupBy('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                ->orderByDesc('revenue')
                ->limit(5)
                ->get()
                ->map(function ($u) {
                    return [
                        'id' => $u->id,
                        'name' => trim($u->prenom . ' ' . $u->nom),
                        'leads_count' => (int) $u->leads_count,
                        'revenue' => (float) $u->revenue,
                        'avatar_path' => $u->avatar_path,
                    ];
                });
        }

        // ==================== RECENT ACTIVITIES ====================
        $recentActivities = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with(['user', 'lead:id,name'])
            ->where('created_at', '>=', $dateFrom)
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($activity) {
                return [
                    'id' => $activity->id,
                    'type' => $activity->type,
                    'subject' => $activity->subject,
                    'status' => $activity->status,
                    'due_date' => $activity->due_date?->format('Y-m-d H:i'),
                    'user' => $activity->user ? trim($activity->user->prenom . ' ' . $activity->user->nom) : null,
                    'lead_name' => $activity->lead?->name,
                ];
            });

        // ==================== RECENT NOTIFICATIONS ====================
        $unreadNotifications = Notification::forUser($userId)->unread()->count();
        $recentNotifications = Notification::forUser($userId)
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($n) {
                return [
                    'id' => $n->id,
                    'title' => $n->title,
                    'message' => $n->message,
                    'read' => $n->read_at !== null,
                    'created_at' => $n->created_at->diffForHumans(),
                ];
            });

        // ==================== TICKETS STATS ====================
        $ticketsByStatus = Ticket::selectRaw("status, COUNT(*) as count")
            ->where('created_at', '>=', $dateFrom)
            ->groupBy('status')
            ->pluck('count', 'status');
        $openTickets = ($ticketsByStatus['open'] ?? 0) + ($ticketsByStatus['in_progress'] ?? 0);

        // ==================== OBJECTIVE STATS ====================
        $revenueObjectives = Objective::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->where('type', 'revenue')
            ->where(function ($q) use ($dateFrom) {
                $q->where('start_date', '>=', $dateFrom)
                  ->orWhere('end_date', '>=', $dateFrom);
            })
            ->get();
        $revenueObjectivesCount = $revenueObjectives->count();
        $revenueObjectivesTarget = $revenueObjectives->sum('target_amount');
        $revenueObjectivesCurrent = $revenueObjectives->sum('current_amount');

        // ==================== RECENT LEADS ====================
        $recentLeads = Lead::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with('assignedTo:id,nom,prenom')
            ->where('created_at', '>=', $dateFrom)
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($lead) {
                return [
                    'id' => $lead->id,
                    'name' => $lead->name,
                    'status' => $lead->status,
                    'priority' => $lead->priority,
                    'potential_value' => $lead->potential_value,
                    'assigned_to' => $lead->assignedTo ? trim($lead->assignedTo->prenom . ' ' . $lead->assignedTo->nom) : null,
                    'created_at' => $lead->created_at->diffForHumans(),
                ];
            });

        // ==================== UPCOMING DEADLINES ====================
        $upcomingDeadlines = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with(['lead:id,name', 'assignedTo:id,nom,prenom'])
            ->where('status', 'pending')
            ->where('due_date', '>=', now())
            ->where('due_date', '<=', now()->addDays(7))
            ->orderBy('due_date')
            ->take(5)
            ->get()
            ->map(function ($activity) {
                return [
                    'id' => $activity->id,
                    'subject' => $activity->subject,
                    'type' => $activity->type,
                    'due_date' => $activity->due_date?->format('Y-m-d H:i'),
                    'lead_name' => $activity->lead?->name,
                    'assigned_to' => $activity->assignedTo ? trim($activity->assignedTo->prenom . ' ' . $activity->assignedTo->nom) : null,
                ];
            });

        // ==================== TODAY AGENDA ====================
        $todayAgenda = CalendarEvent::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with('user:id,nom,prenom')
            ->whereDate('start_datetime', today())
            ->orderBy('start_datetime')
            ->get()
            ->map(fn($e) => [
                'id' => $e->id,
                'title' => $e->title,
                'start' => $e->start_datetime->format('H:i'),
                'end' => $e->end_datetime?->format('H:i'),
                'user' => $e->user ? trim($e->user->prenom . ' ' . $e->user->nom) : null,
            ]);

        // ==================== PENDING TASKS ====================
        $pendingTasks = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with(['lead:id,name', 'assignedTo:id,nom,prenom'])
            ->where('type', 'task')
            ->where('status', 'pending')
            ->orderBy('due_date')
            ->limit(10)
            ->get()
            ->map(fn($a) => [
                'id' => $a->id,
                'subject' => $a->subject,
                'due_date' => $a->due_date?->format('Y-m-d H:i'),
                'lead_name' => $a->lead?->name,
                'assigned_to' => $a->assignedTo ? trim($a->assignedTo->prenom . ' ' . $a->assignedTo->nom) : null,
                'is_overdue' => $a->due_date && $a->due_date->isPast(),
            ]);

        // ==================== ALERTS ====================
        // 3a. Overdue invoices (HIGHEST PRIORITY - financial)
        $overdueInvoices = Invoice::when(!$isAdmin, fn($q) => $q->where('created_by', $user->id))
            ->with('client:id,name')
            ->where('status', 'overdue')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($i) => [
                'id' => $i->id,
                'type' => 'overdue_invoice',
                'priority' => 'high',
                'title' => 'Facture en retard',
                'message' => "Facture #{$i->id} - {$i->client?->name}",
                'amount' => (float) $i->amount,
                'due_date' => $i->due_date?->format('Y-m-d'),
                'created_at' => $i->created_at->diffForHumans(),
            ]);

        // 3b. Overdue activities
        $overdueActivities = LeadActivity::when(!$isAdmin, fn($q) => $q->ownedBy($user))
            ->with(['lead:id,name', 'assignedTo:id,nom,prenom'])
            ->where('status', 'pending')
            ->where('due_date', '<', now())
            ->orderBy('due_date')
            ->limit(10)
            ->get()
            ->map(fn($a) => [
                'id' => $a->id,
                'type' => 'overdue_activity',
                'priority' => 'medium',
                'title' => 'Activité en retard',
                'message' => $a->subject,
                'due_date' => $a->due_date?->format('Y-m-d H:i'),
                'lead_name' => $a->lead?->name,
                'assigned_to' => $a->assignedTo ? trim($a->assignedTo->prenom . ' ' . $a->assignedTo->nom) : null,
                'created_at' => $a->created_at->diffForHumans(),
            ]);

        // 3c. Unread notifications (all users)
        $unreadNotificationsAll = Notification::when(!$isAdmin, fn($q) => $q->forUser($userId))
            ->with('user:id,nom,prenom')
            ->whereNull('read_at')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($n) => [
                'id' => $n->id,
                'type' => 'notification',
                'priority' => 'low',
                'title' => $n->title,
                'message' => $n->message,
                'user' => $n->user ? trim($n->user->prenom . ' ' . $n->user->nom) : null,
                'created_at' => $n->created_at->diffForHumans(),
            ]);

        // Merge with priority sort: high -> medium -> low
        $alerts = $overdueInvoices
            ->concat($overdueActivities)
            ->concat($unreadNotificationsAll)
            ->sortBy('priority', SORT_REGULAR, true)
            ->values()
            ->take(10);

        return [
            'period' => $period,

            // KPI cards
            'total_leads' => $totalLeads,
            'converted_leads' => $convertedLeads,
            'lost_leads' => $lostLeads,
            'conversion_rate' => $conversionRate,
            'total_revenue' => round($totalRevenue, 2),
            'total_losses' => round($totalLosses, 2),
            'potential_revenue' => round($potentialRevenue, 2),
            'paid_revenue' => round($paidRevenue, 2),
            'total_clients' => $totalClients,
            'active_subscriptions' => $activeSubscriptions,
            'subscription_revenue' => round($subscriptionRevenue, 2),
            'total_activities' => $totalActivities,
            'pending_activities' => $pendingActivities,
            'upcoming_activities_count' => $upcomingActivities,
            'open_tickets' => $openTickets,

            // Objectives
            'revenue_objectives_count' => $revenueObjectivesCount,
            'revenue_objectives_target' => round($revenueObjectivesTarget, 2),
            'revenue_objectives_current' => round($revenueObjectivesCurrent, 2),

            // Charts
            'leads_evolution' => is_array($leadsEvolution) ? $leadsEvolution : ($leadsEvolution->toArray() ?? []),
            'revenue_evolution' => $revenueEvolution->toArray(),
            'objectives_evolution' => $objectivesEvolution->toArray(),
            'pipeline_stats' => $pipelineStats->toArray(),
            'pipeline_transitions' => $pipelineTransitions->toArray(),
            'pipeline_funnel' => $funnelData,
            'pipeline_funnel_has_history' => $hasHistory,
            'leads_by_status' => $leadsByStatusData->toArray(),
            'top_sources' => $topSources->toArray(),

            // Lists
            'objectives_list' => $dashboardObjectives->toArray(),
            'top_performers' => $topPerformers->toArray(),
            'recent_activities' => $recentActivities->toArray(),
            'recent_notifications' => $recentNotifications->toArray(),
            'unread_notifications' => $unreadNotifications,
            'recent_leads' => $recentLeads->toArray(),
            'upcoming_deadlines' => $upcomingDeadlines->toArray(),

            // ==================== NEW ADMIN MONITORING ====================
            'today_agenda' => $todayAgenda->toArray(),
            'pending_tasks' => $pendingTasks->toArray(),
            'alerts' => $alerts->toArray(),
        ];
        });

        return response()->json(['success' => true, 'data' => $data]);
    }
}
