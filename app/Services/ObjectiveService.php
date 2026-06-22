<?php

namespace App\Services;

use App\Models\Objective;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Client;
use App\Mail\ObjectiveAchievedMail;
use App\Mail\ObjectiveAssignedMail;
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

    public function notifyAssignedUsers(Objective $objective, array $userIds): void
    {
        $objective->load('creator');

        foreach ($userIds as $userId) {
            $user = \App\Models\User::find($userId);
            if (!$user) {
                continue;
            }

            try {
                Mail::to($user->email)->send(
                    new ObjectiveAssignedMail($objective, $user, $objective->isTeam())
                );
            } catch (\Throwable $e) {
                Log::warning("ObjectiveService@notifyAssignedUsers mail failed for user {$userId}: " . $e->getMessage());
            }

            try {
                app(NotificationService::class)->send(
                    $userId,
                    'Nouvel objectif assigné',
                    "L'objectif \"{$objective->title}\" vous a été assigné.",
                    'objective_assigned',
                    'Objective',
                    $objective->id
                );
            } catch (\Throwable $e) {
                Log::warning("ObjectiveService@notifyAssignedUsers notification failed for user {$userId}: " . $e->getMessage());
            }
        }
    }

    public function computeMemberContributions(Objective $objective): array
    {
        $users = $objective->users;
        if ($users->isEmpty()) {
            return [];
        }

        $startDate = Carbon::parse($objective->start_date)->startOfDay();
        $endDate = Carbon::parse($objective->end_date)->endOfDay();
        $targetPerUser = $users->count() > 0
            ? round((float) $objective->target_amount / $users->count(), 2)
            : 0;

        $contributions = [];

        foreach ($users as $user) {
            $currentAmount = $this->computeAmountForUser($objective, $user, $startDate, $endDate);
            $progress = $targetPerUser > 0
                ? min(round(($currentAmount / $targetPerUser) * 100, 2), 100)
                : 0;

            $contributions[] = [
                'user_id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'avatar_path' => $user->avatar_path,
                'current_amount' => (float) $currentAmount,
                'target_amount' => (float) $targetPerUser,
                'progress' => (float) $progress,
            ];
        }

        usort($contributions, fn($a, $b) => $b['current_amount'] <=> $a['current_amount']);

        return $contributions;
    }

    private function computeAmountForUser(Objective $objective, $user, Carbon $startDate, Carbon $endDate): float
    {
        $leadIds = $objective->leads()->pluck('leads.id');
        $hasLinkedLeads = $leadIds->isNotEmpty();

        switch ($objective->type) {
            case 'leads':
                $query = Lead::where('assigned_to', $user->id)
                    ->where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('id', $leadIds);
                }
                return (float) $query->count();

            case 'meetings':
                $query = LeadActivity::where('type', 'meeting')
                    ->where('assigned_to', $user->id)
                    ->whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'calls':
                $query = LeadActivity::where('type', 'call')
                    ->where('assigned_to', $user->id)
                    ->whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'new_clients':
                $query = Client::whereHas('lead', function ($q) use ($user) {
                    $q->where('assigned_to', $user->id);
                })->whereBetween('created_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('lead_id', $leadIds);
                }
                return (float) $query->count();

            case 'conversion':
                $totalLeads = Lead::where('assigned_to', $user->id)
                    ->whereBetween('updated_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $totalLeads->whereIn('id', $leadIds);
                }
                $total = $totalLeads->count();
                if ($total === 0) return 0;
                $converted = Lead::where('assigned_to', $user->id)
                    ->where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $converted->whereIn('id', $leadIds);
                }
                return round(($converted->count() / $total) * 100, 2);

            case 'revenue':
            default:
                $query = Lead::where('assigned_to', $user->id)
                    ->where('status', 'converted')
                    ->whereBetween('updated_at', [$startDate, $endDate]);
                if ($hasLinkedLeads) {
                    $query->whereIn('id', $leadIds);
                }
                return (float) $query->sum('potential_value');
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

        // === PRE-COMPUTE distributed targets using largest-remainder method ===
        // This ensures sum(period targets) === global target exactly
        $computedTargets = $this->computePeriodTargets($periods, $objective, $type, $filters);

        $evolution = [];
        foreach ($periods as $idx => $period) {
            $periodStart = $period['start'];
            $periodEnd = $period['end'];
            $target = $computedTargets[$idx];

            if ($objective) {
                // ISOLATED SCOPE: single objective
                $objectiveLeadCount = $objective->leads()->count();
                $leadQuery = $objective->leads()->whereBetween('leads.updated_at', [$periodStart, $periodEnd]);
                $hasLinkedLeads = $objectiveLeadCount > 0;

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
                }
            } else {
                // Global view: sum distributed targets of all active objectives of same type
                $activeObjectives = Objective::where('type', $type)
                    ->where(function ($query) use ($periodStart, $periodEnd) {
                        $query->where('start_date', '<=', $periodEnd)
                            ->where('end_date', '>=', $periodStart);
                    })->get();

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

            // Progress: cap at 100%, track overflow
            $overflow = 0;
            if ($target > 0 && $realized > $target) {
                $overflow = round($realized - $target, 2);
                $progress = 100.0;
            } elseif ($target > 0) {
                $progress = min(round(($realized / $target) * 100, 2), 100);
            } else {
                $progress = 0;
            }

            $evolution[] = [
                'period' => $period['label'],
                'start_date' => $periodStart->toDateString(),
                'end_date' => $periodEnd->toDateString(),
                'target' => (float) $target,
                'realized' => (float) $realized,
                'progress' => (float) $progress,
                'overflow' => (float) $overflow,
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

    private function computePeriodTargets(
        array $periods,
        ?Objective $objective,
        string $type,
        array $filters = []
    ): array {
        $n = count($periods);
        $targets = array_fill(0, $n, 0.0);

        if ($type === 'conversion') {
            // Conversion rate targets are percentages, not distributable
            if ($objective) {
                $targets = array_fill(0, $n, (float) $objective->target_amount);
            }
            return $targets;
        }

        if ($objective) {
            // ISOLATED: distribute single objective's target
            $objStart = Carbon::parse($objective->start_date);
            $objEnd = Carbon::parse($objective->end_date);
            $targets = $this->distributeTargetLargestRemainder(
                (float) $objective->target_amount,
                $objStart, $objEnd,
                $periods
            );
        } else {
            // GLOBAL: distribute sum of all active objectives of same type
            $globalTarget = 0;
            $allObjectives = Objective::where('type', $type)->get();
            if ($allObjectives->isEmpty()) {
                return $targets;
            }
            // Use the combined date range of all objectives
            $earliestStart = $allObjectives->min('start_date');
            $latestEnd = $allObjectives->max('end_date');
            $globalTarget = (float) $allObjectives->sum('target_amount');
            $targets = $this->distributeTargetLargestRemainder(
                $globalTarget,
                Carbon::parse($earliestStart),
                Carbon::parse($latestEnd),
                $periods
            );
        }

        return $targets;
    }

    private function distributeTargetLargestRemainder(
        float $totalTarget,
        Carbon $objStart,
        Carbon $objEnd,
        array $periods
    ): array {
        $n = count($periods);
        $targets = [];
        $totalDays = max($objStart->diffInDays($objEnd) + 1, 1);

        // Step 1: compute exact fractional targets
        $exactTargets = [];
        for ($i = 0; $i < $n; $i++) {
            $pStart = $periods[$i]['start'];
            $pEnd = $periods[$i]['end'];
            $overlapStart = $pStart->gt($objStart) ? $pStart : $objStart;
            $overlapEnd = $pEnd->lt($objEnd) ? $pEnd : $objEnd;

            if ($overlapStart->gt($overlapEnd)) {
                $exactTargets[] = 0.0;
            } else {
                $overlapDays = $overlapStart->diffInDays($overlapEnd) + 1;
                $exactTargets[] = ($overlapDays / $totalDays) * $totalTarget;
            }
        }

        // Step 2: largest-remainder method — ensures sum of rounded === totalTarget
        $floors = [];
        $remainders = [];
        $floorSum = 0;

        for ($i = 0; $i < $n; $i++) {
            $floors[$i] = (int) floor($exactTargets[$i]);
            $remainders[$i] = $exactTargets[$i] - $floors[$i];
            $floorSum += $floors[$i];
        }

        // Initialize targets with floor values
        for ($i = 0; $i < $n; $i++) {
            $targets[$i] = (float) $floors[$i];
        }

        // Step 3: distribute remaining units to periods with largest fractional parts
        $remaining = (int) round($totalTarget) - $floorSum;
        $indices = range(0, $n - 1);
        // Sort by descending remainder (largest fractional part gets +1 first)
        usort($indices, function ($a, $b) use ($remainders) {
            if ($remainders[$a] == $remainders[$b]) return 0;
            return $remainders[$a] > $remainders[$b] ? -1 : 1;
        });

        for ($i = 0; $i < $remaining && $i < $n; $i++) {
            $targets[$indices[$i]] += 1.0;
        }

        return $targets;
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