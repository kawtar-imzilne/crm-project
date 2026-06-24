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
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function team(Request $request)
    {
        $period = $request->query('period', 'year');
        $dateFrom = match ($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            default => now()->subYear(),
        };

        $users = User::select('id', 'nom', 'prenom', 'email', 'avatar_path')
            ->get()
            ->map(function ($user) use ($dateFrom) {
                $leadsQuery = Lead::where('assigned_to', $user->id)->where('created_at', '>=', $dateFrom);
                $totalLeads = (clone $leadsQuery)->count();
                $converted = (clone $leadsQuery)->where('status', 'converted')->count();
                $lost = (clone $leadsQuery)->where('status', 'lost')->count();
                $revenue = (clone $leadsQuery)->where('status', 'converted')->sum('potential_value');

                $activitiesCompleted = LeadActivity::where(function ($q) use ($user, $dateFrom) {
                    $q->where('user_id', $user->id)->orWhere('assigned_to', $user->id);
                })->where('created_at', '>=', $dateFrom)->where('status', 'completed')->count();

                $objectivesCount = DB::table('objective_user')->where('user_id', $user->id)->count();

                $activitiesByType = LeadActivity::selectRaw("type, COUNT(*) as count")
                    ->where(function ($q) use ($user, $dateFrom) {
                        $q->where('user_id', $user->id)->orWhere('assigned_to', $user->id);
                    })
                    ->where('created_at', '>=', $dateFrom)
                    ->where('status', 'completed')
                    ->groupBy('type')
                    ->pluck('count', 'type');

                return [
                    'id' => $user->id,
                    'name' => trim($user->prenom.' '.$user->nom) ?: $user->email,
                    'email' => $user->email,
                    'avatar_path' => $user->avatar_path,
                    'total_leads' => $totalLeads,
                    'converted_leads' => $converted,
                    'lost_leads' => $lost,
                    'revenue' => round($revenue, 2),
                    'activities_completed' => $activitiesCompleted,
                    'objectives_count' => $objectivesCount,
                    'activities_by_type' => [
                        'meetings' => (int) ($activitiesByType['meeting'] ?? 0),
                        'calls' => (int) ($activitiesByType['call'] ?? 0),
                        'tasks' => (int) ($activitiesByType['task'] ?? 0),
                    ],
                ];
            });

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function teamMember($id)
    {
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

        $dateFrom = match ($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            default => now()->subYear(),
        };

        // ==================== KPI CARD 1: Leads ====================
        $totalLeads = Lead::where('created_at', '>=', $dateFrom)->count();
        $convertedLeads = Lead::where('status', 'converted')->where('updated_at', '>=', $dateFrom)->count();
        $lostLeads = Lead::where('status', 'lost')->where('updated_at', '>=', $dateFrom)->count();
        $conversionRate = $totalLeads > 0 ? round(($convertedLeads / $totalLeads) * 100) : 0;

        // ==================== KPI CARD 2: Revenue ====================
        $paidRevenue = Invoice::where('status', 'paid')->where('created_at', '>=', $dateFrom)->sum('amount');
        $potentialRevenue = Lead::where('status', 'converted')->where('updated_at', '>=', $dateFrom)->sum('potential_value');
        $totalRevenue = $paidRevenue + $potentialRevenue;
        $totalLosses = Lead::where('status', 'lost')->where('updated_at', '>=', $dateFrom)->sum('potential_value');

        // ==================== GENERAL STATS ====================
        $totalClients = Client::where('created_at', '>=', $dateFrom)->count();
        $activeSubscriptions = Subscription::where('status', 'active')->where('created_at', '>=', $dateFrom)->count();
        $subscriptionRevenue = Subscription::where('status', 'active')->where('created_at', '>=', $dateFrom)->with('items')->get()->sum('total_amount');
        $totalActivities = LeadActivity::where('created_at', '>=', $dateFrom)->count();
        $pendingActivities = LeadActivity::where('status', 'pending')->where('created_at', '>=', $dateFrom)->count();
        $upcomingActivities = LeadActivity::where('status', 'pending')
            ->where('due_date', '>=', now())
            ->where('due_date', '<=', now()->addDays(7))
            ->count();

        // ==================== CHARTS ====================
        $leadsEvolutionQuery = Lead::selectRaw("DATE(created_at) as date, COUNT(*) as count");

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
            ->get();

        // ==================== REVENUE EVOLUTION ====================
        // Use same date range as KPI cards for consistency
        $chartDateFrom = $dateFrom;
        $monthsToShow = (int) $chartDateFrom->diffInMonths(now()) + 1;

        $invoiceRevenue = Invoice::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, SUM(amount) as total")
            ->where('status', 'paid')
            ->where('created_at', '>=', $chartDateFrom)
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $convertedRevenue = Lead::where('status', 'converted')
            ->where('updated_at', '>=', $chartDateFrom)
            ->selectRaw("DATE_FORMAT(updated_at, '%Y-%m') as month, SUM(potential_value) as total")
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $lostRevenue = Lead::where('status', 'lost')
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
            $activeObjectivesQuery = Objective::where('start_date', '<=', $monthEnd)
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
        $topSources = LeadSource::withCount(['leads' => function ($q) use ($dateFrom) {
            $q->where('created_at', '>=', $dateFrom);
        }])
            ->having('leads_count', '>', 0)
            ->orderBy('leads_count', 'desc')
            ->get()
            ->map(fn($s) => ['name' => $s->name, 'count' => $s->leads_count]);

            // ==================== PIPELINE STATS ====================
            $pipelineLeadCounts = PipelineLead::selectRaw('stage_id, COUNT(*) as count')
                ->groupBy('stage_id')
                ->pluck('count', 'stage_id');

        $statusToStage = ['new' => 'Nouveau', 'contacted' => 'Contacté', 'negotiation' => 'Négociation', 'converted' => 'Converti', 'lost' => 'Perdu'];
        $leadStatusCounts = Lead::selectRaw('status, COUNT(*) as count')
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
                    $count = PipelineHistory::where('from_stage_id', $fromStage->id)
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
            $topPerformers = User::select('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                ->selectRaw('COUNT(leads.id) as leads_count')
                ->selectRaw('COALESCE(SUM(CASE WHEN leads.status = "converted" THEN leads.potential_value ELSE 0 END), 0) as revenue')
                ->leftJoin('leads', 'users.id', '=', 'leads.assigned_to')
                ->groupBy('users.id', 'users.nom', 'users.prenom', 'users.avatar_path')
                ->orderByDesc('revenue')
                ->limit(5)
                ->get()
                ->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => trim($user->prenom.' '.$user->nom),
                        'leads_count' => (int) $user->leads_count,
                        'revenue' => (float) $user->revenue,
                        'avatar_path' => $user->avatar_path,
                    ];
                });

            // ==================== RECENT ACTIVITIES ====================
            $recentActivities = LeadActivity::with(['user', 'lead:id,name'])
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
            $recentLeads = Lead::with('assignedTo:id,nom,prenom')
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
            $upcomingDeadlines = LeadActivity::with(['lead:id,name', 'assignedTo:id,nom,prenom'])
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
                $query = PipelineHistory::where('from_stage_id', $fromStage->id)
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
        $nouveauCount = Lead::where('created_at', '>=', $dateFrom)->count();
        
        if ($request->filled('date_from') && $request->filled('date_to')) {
            $dateFromCustom = \Carbon\Carbon::parse($request->date_from)->startOfDay();
            $dateToCustom = \Carbon\Carbon::parse($request->date_to)->endOfDay();
            $nouveauCount = Lead::whereBetween('created_at', [$dateFromCustom, $dateToCustom])->count();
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
                $query = PipelineHistory::where('from_stage_id', $fromStage->id)
                    ->where('to_stage_id', $toStage->id);
                
                if ($request->filled('date_from') && $request->filled('date_to')) {
                    $query->whereBetween('created_at', [$dateFromCustom, $dateToCustom]);
                } else {
                    $query->where('created_at', '>=', $dateFrom);
                }
                
                $convertedCount = $query->count();
                if ($convertedCount > 0) $hasHistory = true;

                // Lost: transitions from this stage to Perdu in period
                $lostQuery = PipelineHistory::where('from_stage_id', $toStage->id);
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
                    $nextQuery = PipelineHistory::where('from_stage_id', $nextFrom->id)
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
        $leadsByStatusCounts = Lead::selectRaw("status, COUNT(*) as count")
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
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => trim($user->prenom . ' ' . $user->nom),
                    'leads_count' => (int) $user->leads_count,
                    'revenue' => (float) $user->revenue,
                    'avatar_path' => $user->avatar_path,
                ];
            });

        // ==================== RECENT ACTIVITIES ====================
        $recentActivities = LeadActivity::with(['user', 'lead:id,name'])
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
        $revenueObjectives = Objective::where('type', 'revenue')
            ->where(function ($q) use ($dateFrom) {
                $q->where('start_date', '>=', $dateFrom)
                  ->orWhere('end_date', '>=', $dateFrom);
            })
            ->get();
        $revenueObjectivesCount = $revenueObjectives->count();
        $revenueObjectivesTarget = $revenueObjectives->sum('target_amount');
        $revenueObjectivesCurrent = $revenueObjectives->sum('current_amount');

        // ==================== RECENT LEADS ====================
        $recentLeads = Lead::with('assignedTo:id,nom,prenom')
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
        $upcomingDeadlines = LeadActivity::with(['lead:id,name', 'assignedTo:id,nom,prenom'])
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
        $todayAgenda = CalendarEvent::with('user:id,nom,prenom')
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
        $pendingTasks = LeadActivity::with(['lead:id,name', 'assignedTo:id,nom,prenom'])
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
        $overdueInvoices = Invoice::with('client:id,name')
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
        $overdueActivities = LeadActivity::with(['lead:id,name', 'assignedTo:id,nom,prenom'])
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
        $unreadNotificationsAll = Notification::with('user:id,nom,prenom')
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

        return response()->json([
            'success' => true,
            'data' => [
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
                'leads_evolution' => $leadsEvolution,
                'revenue_evolution' => $revenueEvolution,
                'objectives_evolution' => $objectivesEvolution,
                'pipeline_stats' => $pipelineStats,
                'pipeline_transitions' => $pipelineTransitions,
                'pipeline_funnel' => $funnelData,
                'pipeline_funnel_has_history' => $hasHistory,
                'leads_by_status' => $leadsByStatusData,
                'top_sources' => $topSources,

                // Lists
                'objectives_list' => $dashboardObjectives,
                'top_performers' => $topPerformers,
                'recent_activities' => $recentActivities,
                'recent_notifications' => $recentNotifications,
                'unread_notifications' => $unreadNotifications,
                'recent_leads' => $recentLeads,
                'upcoming_deadlines' => $upcomingDeadlines,

                // ==================== NEW ADMIN MONITORING ====================
                'today_agenda' => $todayAgenda,
                'pending_tasks' => $pendingTasks,
                'alerts' => $alerts,
            ],
        ]);
    }
}
