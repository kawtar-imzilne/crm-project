<?php

namespace App\Services;

use App\Models\Objective;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Client;
use App\Mail\ObjectiveAchievedMail;
use App\Events\ObjectiveUpdated;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ObjectiveService
{
    public const TYPES = ['revenue', 'leads', 'conversion', 'meetings', 'new_clients', 'calls'];
    public const STATUSES = ['pending', 'in_progress', 'achieved', 'at_risk', 'late'];

    public function computeCurrentAmount(Objective $objective): float
    {
        $startDate = Carbon::parse($objective->start_date)->startOfDay();
        $endDate = Carbon::parse($objective->end_date)->endOfDay();
        $leadIds = $objective->leads()->pluck('leads.id');
        $hasLinkedLeads = $leadIds->isNotEmpty();

        switch ($objective->type) {
            case 'leads':
                if ($hasLinkedLeads) {
                    return (float) $objective->leads()
                        ->where('status', 'converted')
                        ->whereBetween('leads.updated_at', [$startDate, $endDate])
                        ->count();
                }
                return (float) Lead::where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate])
                    ->count();

            case 'meetings':
                $query = LeadActivity::where('type', 'meeting')
                    ->whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'calls':
                $query = LeadActivity::where('type', 'call')
                    ->whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'new_clients':
                $query = Client::whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'conversion':
                if ($hasLinkedLeads) {
                    $totalLeads = $objective->leads()
                        ->whereBetween('leads.updated_at', [$startDate, $endDate])
                        ->count();
                    if ($totalLeads === 0) return 0;
                    $convertedLeads = $objective->leads()
                        ->where('status', 'converted')
                        ->whereBetween('leads.updated_at', [$startDate, $endDate])
                        ->count();
                    return round(($convertedLeads / $totalLeads) * 100, 2);
                }
                $totalLeads = Lead::whereBetween('updated_at', [$startDate, $endDate])->count();
                if ($totalLeads === 0) return 0;
                $convertedLeads = Lead::where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate])
                    ->count();
                return round(($convertedLeads / $totalLeads) * 100, 2);

            case 'revenue':
            default:
                $query = Lead::where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('id', $leadIds);
                }
                return (float) $query->sum('potential_value');
        }
    }

    public function progressPercent(Objective $objective, float $currentAmount = null): float
    {
        $currentAmount = $currentAmount ?? $objective->current_amount;
        if ((float) $objective->target_amount <= 0) return 0;
        
        $progress = ((float) $currentAmount / (float) $objective->target_amount) * 100;
        return min(round($progress, 2), 100);
    }

    public function computeStatus(Objective $objective, float $currentAmount = null): string
    {
        $currentAmount = $currentAmount ?? $this->computeCurrentAmount($objective);
        $progress = $this->progressPercent($objective, $currentAmount);
        $now = Carbon::now();
        $startDate = Carbon::parse($objective->start_date)->startOfDay();
        $endDate = Carbon::parse($objective->end_date)->endOfDay();

        if ($progress >= 100) {
            return 'achieved';
        }

        if ($now->lt($startDate)) {
            return 'pending';
        }

        if ($now->gt($endDate)) {
            return 'late';
        }

        $totalDays = max($startDate->diffInDays($endDate), 1);
        $elapsedDays = max(min($startDate->diffInDays($now), $totalDays), 0);
        $expectedProgress = ($elapsedDays / $totalDays) * 100;
        $threshold = max($expectedProgress * 0.75, 20);

        if ($progress < $threshold) {
            return 'at_risk';
        }

        return 'in_progress';
    }

    public function calculateBonus(Objective $objective, float $currentAmount = null): float
    {
        if ((int) $objective->bonus_percent <= 0) return 0;
        
        $currentAmount = $currentAmount ?? $objective->current_amount;
        if ($this->progressPercent($objective, $currentAmount) < 100) return 0;
        
        return round((float) $objective->target_amount * ((float) $objective->bonus_percent / 100), 2);
    }

    public function refreshObjective(Objective $objective): Objective
    {
        try {
            $currentAmount = $this->computeCurrentAmount($objective);
            $status = $this->computeStatus($objective, $currentAmount);
            $oldStatus = $objective->status;

            if ($objective->current_amount != $currentAmount || $objective->status !== $status) {
                $objective->current_amount = $currentAmount;
                $objective->status = $status;
                $objective->saveQuietly();
            }

            if ($status === 'achieved' && $oldStatus !== 'achieved') {
                try {
                    $objective->load('creator');
                    if ($objective->creator) {
                        Mail::to($objective->creator->email)->send(new ObjectiveAchievedMail($objective));
                    }
                } catch (\Throwable $e) {
                    Log::warning('ObjectiveService@refreshObjective mail failed: ' . $e->getMessage());
                }
            }

            try {
                event(new ObjectiveUpdated($objective));
            } catch (\Throwable $e) {
                Log::warning('ObjectiveService@refreshObjective event dispatch failed: ' . $e->getMessage());
            }
        } catch (\Exception $e) {
            Log::error('ObjectiveService@refreshObjective error: ' . $e->getMessage());
        }

        return $objective;
    }

    public function refreshAllObjectives(): void
    {
        $objectives = Objective::all();
        foreach ($objectives as $objective) {
            $this->refreshObjective($objective);
        }
    }

    public function refreshObjectivesForLead(Lead $lead): void
    {
        try {
            $objectives = Objective::where(function ($query) use ($lead) {
                $query->whereHas('leads', function ($q) use ($lead) {
                    $q->where('leads.id', $lead->id);
                })
                ->orWhere(function ($subQuery) {
                    $subQuery->whereDoesntHave('leads')
                        ->whereIn('type', ['revenue', 'leads', 'conversion', 'new_clients', 'meetings', 'calls']);
                });
            })->get();

            foreach ($objectives as $objective) {
                $this->refreshObjective($objective);
            }
        } catch (\Exception $e) {
            Log::error('ObjectiveService@refreshObjectivesForLead error: ' . $e->getMessage());
        }
    }

    public function buildStats(array $filters = []): array
    {
        $query = Objective::query();

        // ISOLATED SCOPE: عند تحديد objective_id، استخدم فقط هذا الـ objective
        if (!empty($filters['objective_id'])) {
            $query->where('id', $filters['objective_id']);
        } elseif (!empty($filters['type'])) {
            // عند تحديد type فقط (بدون objective_id)، استخدم جميع objectives من هذا النوع
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $query->where(function($q) use ($filters) {
                $q->whereBetween('start_date', [$filters['start_date'], $filters['end_date']])
                  ->orWhereBetween('end_date', [$filters['start_date'], $filters['end_date']])
                  ->orWhere(function($q2) use ($filters) {
                      $q2->where('start_date', '<=', $filters['start_date'])
                         ->where('end_date', '>=', $filters['end_date']);
                  });
            });
        }

        $objectives = $query->get();
        foreach ($objectives as $objective) {
            $this->refreshObjective($objective);
        }
        
        $totalObjectives = $objectives->count();
        $achieved = $objectives->where('status', 'achieved')->count();
        $inProgress = $objectives->where('status', 'in_progress')->count();
        $atRisk = $objectives->where('status', 'at_risk')->count();
        $late = $objectives->where('status', 'late')->count();
        $pending = $objectives->where('status', 'pending')->count();
        $revenueAchieved = $objectives->where('status', 'achieved')->sum('current_amount');
        $globalProgress = $totalObjectives > 0 ? round($objectives->avg(function (Objective $objective) {
            return $this->progressPercent($objective);
        }), 2) : 0;

        // ISOLATED SUMMARY: عند تحديد objective_id، استخدم فقط هذا الـ objective
        // لا تضيف objectives أخرى في summary_by_type
        $summaryByType = $objectives->groupBy('type')->map(function ($group, $type) {
            $progress = $group->count() ? round($group->avg(function (Objective $objective) {
                return $this->progressPercent($objective);
            }), 2) : 0;
            return [
                'type' => $type,
                'count' => $group->count(),
                'target_amount' => (float) $group->sum('target_amount'),
                'current_amount' => (float) $group->sum('current_amount'),
                'average_progress' => $progress,
            ];
        })->toArray();

        // إذا كان objective_id محدد، استخدم بيانات هذا الـ objective فقط
        $selectedObjective = null;
        if (!empty($filters['objective_id']) && $objectives->count() === 1) {
            $objective = $objectives->first();
            $selectedObjective = [
                'id' => $objective->id,
                'title' => $objective->title,
                'description' => $objective->description,
                'type' => $objective->type,
                'status' => $objective->status,
                'start_date' => $objective->start_date?->toDateString(),
                'end_date' => $objective->end_date?->toDateString(),
                'target_amount' => (float) $objective->target_amount,
                'current_amount' => (float) $objective->current_amount,
                'progress' => $this->progressPercent($objective),
                'bonus_amount' => (float) $objective->bonus_amount,
            ];
        }

        return [
            'total_objectives' => $totalObjectives,
            'total_achieved' => $achieved,
            'total_in_progress' => $inProgress,
            'total_at_risk' => $atRisk,
            'total_late' => $late,
            'total_failed' => 0,
            'total_pending' => $pending,
            'total_revenue_achieved' => (float) $revenueAchieved,
            'global_progress' => $globalProgress,
            'summary_by_type' => $summaryByType,
            'top_contributors' => $this->buildTopContributors($filters),
            'top_clients' => $this->buildTopClients($filters),
            'selected_objective' => $selectedObjective,
        ];
    }

    public function buildEvolution(array $filters = []): array
    {
        $startDate = !empty($filters['start_date'])
            ? Carbon::parse($filters['start_date'])->startOfDay()
            : Carbon::now()->startOfMonth();
        $endDate = !empty($filters['end_date'])
            ? Carbon::parse($filters['end_date'])->endOfDay()
            : Carbon::now()->endOfMonth();

        $granularity = $filters['granularity'] ?? 'week';
        $objectiveId = $filters['objective_id'] ?? null;
        $type = $filters['type'] ?? null;

        $hasLinkedLeads = false;
        $objective = null;
        if ($objectiveId) {
            $objective = Objective::find($objectiveId);
            $type = $objective?->type ?? $type;
            $hasLinkedLeads = $objective ? $objective->leads()->count() > 0 : false;
        }

        $type = $type ?? 'revenue';
        $periods = $this->buildPeriods($startDate, $endDate, $granularity);
        $evolution = [];

        foreach ($periods as $period) {
            $periodStart = $period['start'];
            $periodEnd = $period['end'];
            
            if ($objective) {
                // ISOLATED SCOPE: استخدام فقط بيانات الـ objective نفسه
                // بدون خلط مع global stats من باقي النظام
                $target = (float) $objective->target_amount;
                $objectiveLeadCount = $objective->leads()->count();
                $leadQuery = $objective->leads()->whereBetween('leads.updated_at', [$periodStart, $periodEnd]);
                $hasLinkedLeads = $objectiveLeadCount > 0;

                // إذا كان الـ objective عنده linked leads، استخدمهم فقط
                // وإلا، استخدم الـ current_amount المحفوظ في الـ objective (أو 0)
                if ($hasLinkedLeads) {
                    switch ($objective->type) {
                        case 'leads':
                            $realized = $leadQuery->where('status', 'converted')->count();
                            break;
                        case 'meetings':
                            $leadIds = $leadQuery->pluck('leads.id');
                            $realized = LeadActivity::where('type', 'meeting')
                                ->whereIn('lead_id', $leadIds)
                                ->whereBetween('created_at', [$periodStart, $periodEnd])
                                ->count();
                            break;
                        case 'calls':
                            $leadIds = $leadQuery->pluck('leads.id');
                            $query = LeadActivity::where('type', 'call')
                                ->whereBetween('created_at', [$periodStart, $periodEnd]);
                            if ($leadIds->isNotEmpty()) {
                                $query->whereIn('lead_id', $leadIds);
                            }
                            $realized = $query->count();
                            break;
                        case 'new_clients':
                            $leadIds = $leadQuery->pluck('leads.id');
                            $query = Client::whereBetween('created_at', [$periodStart, $periodEnd]);
                            if ($leadIds->isNotEmpty()) {
                                $query->whereIn('lead_id', $leadIds);
                            }
                            $realized = $query->count();
                            break;
                        case 'conversion':
                            $totalLeads = $leadQuery->count();
                            $converted = $leadQuery->where('status', 'converted')->count();
                            $realized = $totalLeads === 0 ? 0 : round(($converted / $totalLeads) * 100, 2);
                            break;
                        default:
                            $realized = (float) $leadQuery
                                ->where('status', 'converted')
                                ->sum('potential_value');
                            break;
                    }
                } else {
                    // No linked leads: calculate real historical data from global scope
                    switch ($objective->type) {
                        case 'leads':
                            $realized = Lead::where('status', 'converted')
                                ->whereBetween('updated_at', [$periodStart, $periodEnd])->count();
                            break;
                        case 'meetings':
                            $realized = LeadActivity::where('type', 'meeting')
                                ->whereBetween('created_at', [$periodStart, $periodEnd])->count();
                            break;
                        case 'calls':
                            $realized = LeadActivity::where('type', 'call')
                                ->whereBetween('created_at', [$periodStart, $periodEnd])->count();
                            break;
                        case 'new_clients':
                            $realized = Client::whereBetween('created_at', [$periodStart, $periodEnd])->count();
                            break;
                        case 'conversion':
                            $totalLeads = Lead::whereBetween('updated_at', [$periodStart, $periodEnd])->count();
                            $converted = Lead::where('status', 'converted')
                                ->whereBetween('updated_at', [$periodStart, $periodEnd])->count();
                            $realized = $totalLeads === 0 ? 0 : round(($converted / $totalLeads) * 100, 2);
                            break;
                        default:
                            $realized = (float) Lead::where('status', 'converted')
                                ->whereBetween('updated_at', [$periodStart, $periodEnd])->sum('potential_value');
                            break;
                    }
                    // Use target_amount per period (spread across periods)
                    $target = (float) $objective->target_amount;
                }
            } else {
                // Global view: حساب من جميع objectives من نفس النوع
                $objectives = Objective::where('type', $type)
                    ->where(function ($query) use ($periodStart, $periodEnd) {
                        $query->where('start_date', '<=', $periodEnd)
                            ->where('end_date', '>=', $periodStart);
                    })->get();
                $target = $objectives->sum('target_amount');

                switch ($type) {
                    case 'leads':
                        $realized = Lead::where('status', 'converted')
                            ->whereBetween('updated_at', [$periodStart, $periodEnd])
                            ->count();
                        break;
                    case 'meetings':
                        $realized = LeadActivity::where('type', 'meeting')
                            ->whereBetween('created_at', [$periodStart, $periodEnd])
                            ->count();
                        break;
                    case 'calls':
                        $realized = LeadActivity::where('type', 'call')
                            ->whereBetween('created_at', [$periodStart, $periodEnd])
                            ->count();
                        break;
                    case 'new_clients':
                        $realized = Client::whereBetween('created_at', [$periodStart, $periodEnd])->count();
                        break;
                    case 'conversion':
                        $totalLeads = Lead::whereBetween('updated_at', [$periodStart, $periodEnd])->count();
                        $converted = Lead::where('status', 'converted')
                            ->whereBetween('updated_at', [$periodStart, $periodEnd])
                            ->count();
                        $realized = $totalLeads === 0 ? 0 : round(($converted / $totalLeads) * 100, 2);
                        break;
                    default:
                        $realized = (float) Lead::where('status', 'converted')
                            ->whereBetween('updated_at', [$periodStart, $periodEnd])
                            ->sum('potential_value');
                        break;
                }
            }

            $evolution[] = [
                'period' => $period['label'],
                'start_date' => $periodStart->toDateString(),
                'end_date' => $periodEnd->toDateString(),
                'target' => (float) $target,
                'realized' => (float) $realized,
                'progress' => $target > 0 ? min(round(($realized / $target) * 100, 2), 100) : 0,
            ];
        }

        return [
            'evolution' => $evolution,
            'has_linked_leads' => $hasLinkedLeads,
        ];
    }

    private function buildPeriods(Carbon $startDate, Carbon $endDate, string $granularity): array
    {
        $periods = [];
        $current = $startDate->copy();
        $weekNumber = 1;

        if ($granularity === 'day') {
            while ($current->lte($endDate)) {
                $periods[] = [
                    'label' => $current->format('d M'),
                    'start' => $current->copy()->startOfDay(),
                    'end' => $current->copy()->endOfDay(),
                ];
                $current->addDay();
            }
        } elseif ($granularity === 'week') {
            while ($current->lte($endDate)) {
                $weekStart = $current->copy()->startOfWeek();
                $weekEnd = $current->copy()->endOfWeek();
                if ($weekEnd->gt($endDate)) {
                    $weekEnd = $endDate->copy()->endOfDay();
                }
                $periods[] = [
                    'label' => 'Sem ' . $weekNumber,
                    'start' => $weekStart->copy()->startOfDay(),
                    'end' => $weekEnd->copy()->endOfDay(),
                ];
                $current = $weekEnd->copy()->addDay();
                $weekNumber++;
            }
        } else {
            while ($current->lte($endDate)) {
                $monthStart = $current->copy()->startOfMonth();
                $monthEnd = $current->copy()->endOfMonth();
                if ($monthEnd->gt($endDate)) {
                    $monthEnd = $endDate->copy()->endOfDay();
                }
                $periods[] = [
                    'label' => $monthStart->format('M Y'),
                    'start' => $monthStart->copy()->startOfDay(),
                    'end' => $monthEnd->copy()->endOfDay(),
                ];
                $current = $monthEnd->copy()->addDay();
            }
        }

        return $periods;
    }

    private function buildTopContributors(array $filters = [], int $limit = 5): array
    {
        $startDate = !empty($filters['start_date'])
            ? Carbon::parse($filters['start_date'])->startOfDay()
            : Carbon::now()->subMonth()->startOfDay();
        $endDate = !empty($filters['end_date'])
            ? Carbon::parse($filters['end_date'])->endOfDay()
            : Carbon::now()->endOfDay();

        $query = Lead::where('status', 'converted')
            ->whereBetween('created_at', [$startDate, $endDate]);

        if (!empty($filters['objective_id'])) {
            $query->whereHas('objectives', function ($q) use ($filters) {
                $q->where('objectives.id', $filters['objective_id']);
            });
        } elseif (!empty($filters['type'])) {
            $query->whereHas('objectives', function ($q) use ($filters) {
                $q->where('objectives.type', $filters['type']);
            });
        }

        return $query
            ->orderByDesc('potential_value')
            ->limit($limit)
            ->get()
            ->map(function (Lead $lead) {
                return [
                    'id' => $lead->id,
                    'name' => $lead->name ?: ($lead->contact_name ?: 'Lead sans nom'),
                    'revenue' => (float) $lead->potential_value,
                    'converted_at' => $lead->created_at?->toDateString(),
                ];
            })
            ->toArray();
    }

    private function buildTopClients(array $filters = [], int $limit = 5): array
    {
        $startDate = !empty($filters['start_date'])
            ? Carbon::parse($filters['start_date'])->startOfDay()
            : Carbon::now()->subMonth()->startOfDay();
        $endDate = !empty($filters['end_date'])
            ? Carbon::parse($filters['end_date'])->endOfDay()
            : Carbon::now()->endOfDay();

        $objectiveType = $filters['type'] ?? null;
        $activityType = null;
        if ($objectiveType === 'calls') $activityType = 'call';
        elseif ($objectiveType === 'meetings') $activityType = 'meeting';

        $leadQuery = Lead::query()
            ->whereHas('client')
            ->whereBetween('created_at', [$startDate, $endDate]);

        if (!empty($filters['objective_id'])) {
            $leadQuery->whereHas('objectives', function ($q) use ($filters) {
                $q->where('objectives.id', $filters['objective_id']);
            });
        }

        $leads = $leadQuery->with(['client', 'activities' => function ($q) use ($activityType, $startDate, $endDate) {
            $q->whereBetween('created_at', [$startDate, $endDate]);
            if ($activityType) {
                $q->where('type', $activityType);
            }
        }])->get();

        $clientStats = [];
        foreach ($leads as $lead) {
            if (!$lead->client) continue;
            $clientId = $lead->client->id;
            if (!isset($clientStats[$clientId])) {
                $clientStats[$clientId] = [
                    'id' => $lead->client->id,
                    'name' => $lead->client->name,
                    'activities_count' => 0,
                ];
            }
            $clientStats[$clientId]['activities_count'] += $lead->activities->count();
        }

        usort($clientStats, fn($a, $b) => $b['activities_count'] <=> $a['activities_count']);

        return array_values(array_slice($clientStats, 0, $limit));
    }
}