<?php
// app/Http/Controllers/Api/ObjectiveController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Objective;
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
            $query = Objective::with(['creator', 'users'])->orderByDesc('created_at');

            if ($request->has('type')) {
                $query->where('type', $request->type);
            }

            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $perPage = min((int) $request->get('per_page', 20), 100);
            $objectives = $query->paginate($perPage);
            
            foreach ($objectives as $objective) {
                $this->objectiveService->refreshObjective($objective);
            }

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
            $objective = Objective::with(['creator', 'leads', 'users'])->findOrFail($id);
            $this->objectiveService->refreshObjective($objective);

            return response()->json([
                'success' => true,
                'data' => $objective,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in show: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Objectif non trouvé'
            ], 404);
        }
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'type' => 'required|in:revenue,leads,conversion,meetings,new_clients,calls',
                'target_amount' => 'required|numeric|min:0',
                'minimum_expected_percent' => 'nullable|integer|min:0|max:100',
                'bonus_percent' => 'nullable|integer|min:0|max:100',
                'start_date' => 'required|date',
                'end_date' => 'required|date|after_or_equal:start_date',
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

            $objective = Objective::create($validated);

            if ($request->has('assigned_users')) {
                $objective->users()->sync($request->assigned_users);
            }
            $this->objectiveService->refreshObjective($objective);

            return response()->json([
                'success' => true,
                'message' => 'Objectif créé avec succès',
                'data' => $objective->fresh(['creator']),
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
            $objective = Objective::findOrFail($id);

            $validated = $request->validate([
                'title' => 'sometimes|string|max:255',
                'description' => 'nullable|string',
                'type' => 'sometimes|in:revenue,leads,conversion,meetings,new_clients,calls',
                'target_amount' => 'sometimes|numeric|min:0',
                'minimum_expected_percent' => 'nullable|integer|min:0|max:100',
                'bonus_percent' => 'nullable|integer|min:0|max:100',
                'start_date' => 'sometimes|date',
                'end_date' => 'sometimes|date|after_or_equal:start_date',
                'assigned_users' => 'nullable|array',
                'assigned_users.*' => 'integer|exists:users,id',
            ]);

            $objective->update($validated);

            if ($request->has('assigned_users')) {
                $objective->users()->sync($request->assigned_users);
            }
            $this->objectiveService->refreshObjective($objective);

            return response()->json([
                'success' => true,
                'message' => 'Objectif mis à jour avec succès',
                'data' => $objective,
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
            $objective = Objective::findOrFail($id);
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
}