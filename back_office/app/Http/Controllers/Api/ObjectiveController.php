<?php
// app/Http/Controllers/Api/ObjectiveController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Objective;
use App\Models\LeadActivity;
use App\Models\Lead;
use App\Models\Client;
use App\Services\ObjectiveService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class ObjectiveController extends Controller
{
    protected ObjectiveService $objectiveService;

    public function __construct(ObjectiveService $objectiveService)
    {
        $this->objectiveService = $objectiveService;
    }

    public function index(Request $request)
    {
        try {
            $user = auth()->user();
            $query = Objective::with(['creator', 'users'])->orderByDesc('created_at');

            if ($user->role !== 'admin') {
                $query->ownedBy($user);
            }

            if ($request->has('type')) {
                $query->where('type', $request->type);
            }

            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $perPage = min((int) $request->get('per_page', 20), 100);
            $objectives = $query->paginate($perPage);

            // Lazy-load progress for each objective without DB writes
            $objectives->getCollection()->transform(function ($objective) {
                $objective->setAttribute('progress_percent', $this->objectiveService->progressPercent($objective));
                $objective->setAttribute('current_amount', $this->objectiveService->computeCurrentAmount($objective));
                return $objective;
            });

            return response()->json([
                'success' => true,
                'data' => $objectives
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error in index: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des objectifs: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $user = auth()->user();
            $objective = Objective::when($user->role !== 'admin', fn($q) => $q->ownedBy($user))
                ->with(['creator', 'leads', 'users'])->findOrFail($id);
            $objective->setAttribute('progress_percent', $this->objectiveService->progressPercent($objective));
            $objective->setAttribute('current_amount', $this->objectiveService->computeCurrentAmount($objective));

            return response()->json([
                'success' => true,
                'data' => $objective,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in show: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Objectif non trouvé'
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'type' => 'required|exists:objective_types,key',
                'target_amount' => 'required|numeric|min:0',
                'minimum_expected_percent' => 'nullable|integer|min:0|max:100',
                'bonus_percent' => 'nullable|integer|min:0|max:100',
                'start_date' => 'required|date',
                'end_date' => 'required|date|after_or_equal:start_date',
                'mode' => 'nullable|in:individual,team',
                'assigned_users' => 'nullable|array',
                'assigned_users.*' => 'integer|exists:users,id',
            ]);

            $userId = Auth::id();
            if (!$userId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            $validated['created_by'] = $userId;
            $validated['status'] = 'pending';
            $validated['current_amount'] = 0;
            $validated['mode'] = $validated['mode'] ?? Objective::MODE_INDIVIDUAL;

            if ($validated['mode'] === Objective::MODE_TEAM && empty($validated['assigned_users'])) {
                $validated['assigned_users'] = [$userId];
            }

            $objective = Objective::create($validated);

            if (!empty($validated['assigned_users'])) {
                $objective->users()->sync($validated['assigned_users']);
                $this->objectiveService->notifyAssignedUsers($objective, $validated['assigned_users']);
            }
            $this->objectiveService->refreshObjective($objective);

            return response()->json([
                'success' => true,
                'message' => 'Objectif créé avec succès',
                'data' => $objective->fresh(['creator', 'users']),
            ], 201);
            
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur création objectif: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $user = auth()->user();
            $objective = Objective::when($user->role !== 'admin', fn($q) => $q->ownedBy($user))
                ->findOrFail($id);

            $validated = $request->validate([
                'title' => 'sometimes|string|max:255',
                'description' => 'nullable|string',
                'type' => 'sometimes|exists:objective_types,key',
                'target_amount' => 'sometimes|numeric|min:0',
                'minimum_expected_percent' => 'nullable|integer|min:0|max:100',
                'bonus_percent' => 'nullable|integer|min:0|max:100',
                'start_date' => 'sometimes|date',
                'end_date' => 'sometimes|date|after_or_equal:start_date',
                'mode' => 'nullable|in:individual,team',
                'assigned_users' => 'nullable|array',
                'assigned_users.*' => 'integer|exists:users,id',
            ]);

            $objective->update($validated);

            if (array_key_exists('assigned_users', $validated)) {
                $oldUserIds = $objective->users()->pluck('users.id')->map(fn($id) => (int) $id)->toArray();
                $newUserIds = array_map('intval', $validated['assigned_users']);
                $objective->users()->sync($newUserIds);
                $addedUserIds = array_diff($newUserIds, $oldUserIds);
                if (!empty($addedUserIds)) {
                    $this->objectiveService->notifyAssignedUsers($objective, array_values($addedUserIds));
                }
            }
            $this->objectiveService->refreshObjective($objective);

            return response()->json([
                'success' => true,
                'message' => 'Objectif mis à jour avec succès',
                'data' => $objective->fresh(['creator', 'users']),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in update: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $user = auth()->user();
            $objective = Objective::when($user->role !== 'admin', fn($q) => $q->ownedBy($user))
                ->findOrFail($id);
            $objective->delete();

            return response()->json([
                'success' => true,
                'message' => 'Objectif supprimé avec succès',
            ]);
        } catch (\Exception $e) {
            Log::error('Error in destroy: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    public function stats(Request $request)
    {
        try {
            // Récupérer tous les paramètres de la requête
            $allParams = $request->all();
            
            // Filtrer uniquement les paramètres valides
            $validParams = [];
            
            // objective_id (peut être null ou un entier)
            if ($request->has('objective_id')) {
                $validParams['objective_id'] = $request->input('objective_id');
            }
            
            // type
            if ($request->has('type')) {
                $validParams['type'] = $request->input('type');
            }
            
            // start_date et end_date
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');
            
            if ($startDate && $endDate) {
                $validParams['start_date'] = Carbon::parse($startDate)->toDateString();
                $validParams['end_date'] = Carbon::parse($endDate)->toDateString();
            }
            
            // Construire les filtres pour le service
            $filters = [];
            
            if (!empty($validParams['objective_id'])) {
                $filters['objective_id'] = $validParams['objective_id'];
            }
            
            if (!empty($validParams['type'])) {
                $filters['type'] = $validParams['type'];
            }
            
            if (!empty($validParams['start_date']) && !empty($validParams['end_date'])) {
                $filters['start_date'] = $validParams['start_date'];
                $filters['end_date'] = $validParams['end_date'];
            }
            
            // Log pour déboguer
            Log::info('Stats request params:', [
                'all_params' => $allParams,
                'filters' => $filters
            ]);
            
            $stats = $this->objectiveService->buildStats($filters);
            
            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error in stats: ' . $e->getMessage() . ' in ' . $e->getFile() . ' on line ' . $e->getLine());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage()
            ], 500);
        }
    }

    public function evolution(Request $request)
    {
        try {
            // Récupérer tous les paramètres
            $allParams = $request->all();
            
            // Validation simple sans rejeter les paramètres supplémentaires
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');
            
            if (!$startDate || !$endDate) {
                return response()->json([
                    'success' => false,
                    'message' => 'Les dates start_date et end_date sont requises'
                ], 422);
            }
            
            $evolution = $this->objectiveService->buildEvolution([
                'objective_id' => $request->input('objective_id'),
                'type' => $request->input('type'),
                'start_date' => $startDate,
                'end_date' => $endDate,
                'granularity' => $request->input('granularity', 'week'),
            ]);
            
            return response()->json([
                'success' => true,
                'data' => $evolution,
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error in evolution: ' . $e->getMessage() . ' in ' . $e->getFile() . ' on line ' . $e->getLine());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'évolution: ' . $e->getMessage()
            ], 500);
        }
    }

    public function refreshAll()
    {
        try {
            $this->objectiveService->refreshAllObjectives();
            
            return response()->json([
                'success' => true,
                'message' => 'Tous les objectifs ont été recalculés',
            ]);
        } catch (\Exception $e) {
            Log::error('Error in refreshAll: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du recalcule: ' . $e->getMessage()
            ], 500);
        }
    }

    public function data(Request $request, $id)
    {
        try {
            $authUser = auth()->user();
            $objective = Objective::when($authUser->role !== 'admin', fn($q) => $q->ownedBy($authUser))
                ->with(['leads', 'users'])->findOrFail($id);

            // Period filtering: use provided dates or fall back to objective's full range
            $periodStart = $request->input('start_date')
                ? Carbon::parse($request->input('start_date'))->startOfDay()
                : Carbon::parse($objective->start_date)->startOfDay();
            $periodEnd = $request->input('end_date')
                ? Carbon::parse($request->input('end_date'))->endOfDay()
                : Carbon::parse($objective->end_date)->endOfDay();

            $leadIds = $objective->leads()->pluck('leads.id');
            $hasLinkedLeads = $leadIds->isNotEmpty();

            $isDataAdmin = $authUser->role === 'admin';
            $records = collect();

            switch ($objective->type) {
                case 'calls':
                    $query = LeadActivity::when(!$isDataAdmin, fn($q) => $q->ownedBy($authUser))
                        ->with(['lead.client', 'user', 'assignedTo'])
                        ->where('type', 'call')
                        ->whereBetween('created_at', [$periodStart, $periodEnd]);
                    if ($hasLinkedLeads) {
                        $query->whereIn('lead_id', $leadIds);
                    }
                    $records = $query->orderByDesc('created_at')->get()->map(function ($activity) {
                        return [
                            'id' => $activity->id,
                            'date' => $activity->created_at->toISOString(),
                            'lead_name' => $activity->lead ? $activity->lead->name : '—',
                            'client_name' => $activity->lead && $activity->lead->client
                                ? $activity->lead->client->name
                                : '—',
                            'commercial' => $activity->user ? $activity->user->name : '—',
                            'status' => $activity->status,
                            'duration' => $activity->duration_minutes,
                            'subject' => $activity->subject,
                        ];
                    });
                    break;

                case 'meetings':
                    $query = LeadActivity::when(!$isDataAdmin, fn($q) => $q->ownedBy($authUser))
                        ->with(['lead.client', 'user', 'assignedTo'])
                        ->where('type', 'meeting')
                        ->whereBetween('created_at', [$periodStart, $periodEnd]);
                    if ($hasLinkedLeads) {
                        $query->whereIn('lead_id', $leadIds);
                    }
                    $records = $query->orderByDesc('created_at')->get()->map(function ($activity) {
                        return [
                            'id' => $activity->id,
                            'date' => $activity->created_at->toISOString(),
                            'lead_name' => $activity->lead ? $activity->lead->name : '—',
                            'client_name' => $activity->lead && $activity->lead->client
                                ? $activity->lead->client->name
                                : '—',
                            'commercial' => $activity->user ? $activity->user->name : '—',
                            'status' => $activity->status,
                            'duration' => $activity->duration_minutes,
                            'subject' => $activity->subject,
                        ];
                    });
                    break;

                case 'leads':
                    $query = Lead::when(!$isDataAdmin, fn($q) => $q->ownedBy($authUser))
                        ->with(['client', 'assignedTo'])
                        ->where('status', 'converted')
                        ->whereBetween('updated_at', [$periodStart, $periodEnd]);
                    if ($hasLinkedLeads) {
                        $query->whereIn('id', $leadIds);
                    }
                    $records = $query->orderByDesc('updated_at')->get()->map(function ($lead) {
                        return [
                            'id' => $lead->id,
                            'date' => $lead->updated_at->toISOString(),
                            'lead_name' => $lead->name,
                            'client_name' => $lead->client ? $lead->client->name : '—',
                            'commercial' => $lead->assignedTo ? $lead->assignedTo->name : '—',
                            'status' => $lead->status,
                            'value' => $lead->potential_value,
                        ];
                    });
                    break;

                case 'revenue':
                    $query = Lead::when(!$isDataAdmin, fn($q) => $q->ownedBy($authUser))
                        ->with(['client', 'assignedTo'])
                        ->where('status', 'converted')
                        ->whereBetween('updated_at', [$periodStart, $periodEnd]);
                    if ($hasLinkedLeads) {
                        $query->whereIn('id', $leadIds);
                    }
                    $records = $query->orderByDesc('updated_at')->get()->map(function ($lead) {
                        return [
                            'id' => $lead->id,
                            'date' => $lead->updated_at->toISOString(),
                            'lead_name' => $lead->name,
                            'client_name' => $lead->client ? $lead->client->name : '—',
                            'commercial' => $lead->assignedTo ? $lead->assignedTo->name : '—',
                            'status' => $lead->status,
                            'value' => $lead->potential_value,
                        ];
                    });
                    break;

                default:
                    break;
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'type' => $objective->type,
                    'records' => $records,
                    'count' => $records->count(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error in data: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des données: ' . $e->getMessage()
            ], 500);
        }
    }

    public function contributions($id)
    {
        try {
            $authUser = auth()->user();
            $objective = Objective::when($authUser->role !== 'admin', fn($q) => $q->ownedBy($authUser))
                ->with(['users', 'creator'])->findOrFail($id);

            if (!$objective->isTeam()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Les contributions ne sont disponibles que pour les objectifs d\'équipe'
                ], 422);
            }

            $contributions = $this->objectiveService->computeMemberContributions($objective);

            return response()->json([
                'success' => true,
                'data' => [
                    'objective_id' => $objective->id,
                    'mode' => $objective->mode,
                    'target_amount' => (float) $objective->target_amount,
                    'current_amount' => (float) $objective->current_amount,
                    'members_count' => $objective->users->count(),
                    'contributions' => $contributions,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error in contributions: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des contributions: ' . $e->getMessage()
            ], 500);
        }
    }
}