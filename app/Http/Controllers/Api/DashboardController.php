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
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function team()
    {
        $users = User::select('id', 'nom', 'prenom', 'email', 'avatar_path')
            ->get()
            ->map(function ($user) {
                $leadsQuery = Lead::where('assigned_to', $user->id);
                $totalLeads = (clone $leadsQuery)->count();
                $converted = (clone $leadsQuery)->where('status', 'converted')->count();
                $lost = (clone $leadsQuery)->where('status', 'lost')->count();
                $revenue = (clone $leadsQuery)->where('status', 'converted')->sum('potential_value');

                $activitiesCompleted = LeadActivity::where(function ($q) use ($user) {
                    $q->where('user_id', $user->id)->orWhere('assigned_to', $user->id);
                })->where('status', 'completed')->count();

                $objectivesCount = DB::table('objective_user')->where('user_id', $user->id)->count();

                $activitiesByType = LeadActivity::selectRaw('type, COUNT(*) as count')
                    ->where(function ($q) use ($user) {
                        $q->where('user_id', $user->id)->orWhere('assigned_to', $user->id);
                    })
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

    public function stats()
    {
        $userId = auth()->id();
        $cacheKey = "dashboard_stats_{$userId}";

        return Cache::remember($cacheKey, 60, function () use ($userId) {
            // ==================== KPI CARD 1: Leads ====================
            $totalLeads = Lead::count();
            $convertedLeads = Lead::where('status', 'converted')->count();
            $lostLeads = Lead::where('status', 'lost')->count();
            $conversionRate = $totalLeads > 0 ? round(($convertedLeads / $totalLeads) * 100) : 0;

            // ==================== KPI CARD 2: Revenue ====================
            $totalRevenue = Invoice::where('status', 'paid')->sum('total_amount');
            $potentialRevenue = Lead::where('status', 'converted')->sum('potential_value');

            // ==================== GENERAL STATS ====================
            $totalClients = Client::count();
            $activeSubscriptions = Subscription::where('status', 'active')->count();
            $totalActivities = LeadActivity::count();
            $pendingActivities = LeadActivity::where('status', 'pending')->count();
            $upcomingActivities = LeadActivity::where('status', 'pending')
                ->where('due_date', '>=', now())
                ->where('due_date', '<=', now()->addDays(7))
                ->count();

            // ==================== CHARTS ====================
            $leadsEvolution = Lead::selectRaw('DATE(created_at) as date, COUNT(*) as count')
                ->where('created_at', '>=', now()->subDays(30))
                ->groupBy('date')
                ->orderBy('date')
                ->get();

            // ==================== REVENUE EVOLUTION (last 6 months) ====================
            $invoiceRevenue = Invoice::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, SUM(total_amount) as total")
                ->where('status', 'paid')
                ->where('created_at', '>=', now()->subMonths(6))
                ->groupBy('month')
                ->orderBy('month')
                ->pluck('total', 'month');

            $convertedRevenue = Lead::where('status', 'converted')
                ->where('updated_at', '>=', now()->subMonths(6))
                ->selectRaw("DATE_FORMAT(updated_at, '%Y-%m') as month, SUM(potential_value) as total")
                ->groupBy('month')
                ->orderBy('month')
                ->pluck('total', 'month');

            $lostRevenue = Lead::where('status', 'lost')
                ->where('updated_at', '>=', now()->subMonths(6))
                ->selectRaw("DATE_FORMAT(updated_at, '%Y-%m') as month, SUM(potential_value) as total")
                ->groupBy('month')
                ->orderBy('month')
                ->pluck('total', 'month');

            $months = collect();
            for ($i = 5; $i >= 0; $i--) {
                $month = now()->subMonths($i)->format('Y-m');
                $revenue = (float) ($invoiceRevenue[$month] ?? 0) + (float) ($convertedRevenue[$month] ?? 0);
                $lost = (float) ($lostRevenue[$month] ?? 0);
                $months->push(['month' => $month, 'revenue' => round($revenue, 2), 'lost' => round($lost, 2)]);
            }
            $revenueEvolution = $months;

            // ==================== TOP SOURCES ====================
            $topSources = LeadSource::withCount('leads')
                ->having('leads_count', '>', 0)
                ->orderBy('leads_count', 'desc')
                ->get()
                ->map(fn ($s) => ['name' => $s->name, 'count' => $s->leads_count]);

            // ==================== PIPELINE STATS ====================
            $pipelineLeadCounts = PipelineLead::selectRaw('stage_id, COUNT(*) as count')
                ->groupBy('stage_id')
                ->pluck('count', 'stage_id');

            $statusToStage = ['new' => 'Nouveau', 'contacted' => 'Contacté', 'negotiation' => 'Négociation', 'converted' => 'Converti', 'lost' => 'Perdu'];
            $leadStatusCounts = Lead::selectRaw('status, COUNT(*) as count')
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

            return response()->json([
                'success' => true,
                'data' => [
                    'total_leads' => $totalLeads,
                    'converted_leads' => $convertedLeads,
                    'lost_leads' => $lostLeads,
                    'conversion_rate' => $conversionRate,
                    'total_revenue' => round($totalRevenue, 2),
                    'potential_revenue' => round($potentialRevenue, 2),
                    'paid_revenue' => round($totalRevenue, 2),
                    'total_clients' => $totalClients,
                    'active_subscriptions' => $activeSubscriptions,
                    'total_activities' => $totalActivities,
                    'pending_activities' => $pendingActivities,
                    'upcoming_activities_count' => $upcomingActivities,
                    'open_tickets' => $openTickets,
                    'leads_evolution' => $leadsEvolution,
                    'revenue_evolution' => $revenueEvolution,
                    'pipeline_stats' => $pipelineStats,
                    'pipeline_transitions' => $pipelineTransitions,
                    'leads_by_status' => $leadsByStatusData,
                    'top_sources' => $topSources,
                    'top_performers' => $topPerformers,
                    'recent_activities' => $recentActivities,
                    'recent_notifications' => $recentNotifications,
                    'unread_notifications' => $unreadNotifications,
                    'recent_leads' => $recentLeads,
                    'upcoming_deadlines' => $upcomingDeadlines,
                ],
            ]);
        });
    }
}
