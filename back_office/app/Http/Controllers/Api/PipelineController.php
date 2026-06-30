<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Pipeline;
use App\Models\PipelineStage;
use App\Models\PipelineHistory;
use App\Models\PipelineLead;
use App\Models\Lead;
use App\Services\ObjectiveService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class PipelineController extends Controller
{
    /**
     * Get pipeline stages with leads filtered by date
     */
    public function index(Request $request)
    {
        try {
            $user = auth()->user();
            $isAdmin = $user->role === 'admin';

            $startDate = $request->start_date;
            $endDate = $request->end_date;
            
            if ($startDate && $endDate) {
                $startDate = Carbon::parse($startDate)->startOfDay();
                $endDate = Carbon::parse($endDate)->endOfDay();
            }
            
            $pipeline = Pipeline::with(['stages' => function ($query) {
                $query->orderBy('position');
            }])->first();

            if (!$pipeline) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun pipeline trouvé. Veuillez créer un pipeline.'
                ], 404);
            }

            $stageIds = $pipeline->stages->pluck('id');

            // Single query: get all leads across all stages with their stage mapping
            $allLeads = Lead::with([
                'category', 
                'source', 
                'assignedTo',
                'createdBy',
                'updatedBy',
                'pipelineLeads'
            ])->whereHas('pipelineLeads', function ($query) use ($stageIds) {
                $query->whereIn('stage_id', $stageIds);
            })
            ->when($startDate && $endDate, function ($q) use ($startDate, $endDate) {
                $q->whereBetween('created_at', [$startDate, $endDate]);
            })
            ->when(!$isAdmin, function ($q) use ($user) {
                $q->ownedBy($user);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->groupBy(function ($lead) {
                return $lead->pipelineLeads->first()?->stage_id ?? 0;
            });

            $stagesWithLeads = $pipeline->stages->map(function ($stage) use ($allLeads) {
                $leads = $allLeads->get($stage->id, collect());
                return [
                    'id' => $stage->id,
                    'name' => $stage->name,
                    'position' => $stage->position,
                    'leads' => $leads,
                    'leads_count' => $leads->count()
                ];
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'stages' => $stagesWithLeads
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error('PipelineController@index error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get statistics with date filter
     */
    public function getStats(Request $request)
    {
        try {
            $user = auth()->user();
            $isAdmin = $user->role === 'admin';

            $startDate = $request->start_date;
            $endDate = $request->end_date;
            
            if ($startDate && $endDate) {
                $startDate = Carbon::parse($startDate)->startOfDay();
                $endDate = Carbon::parse($endDate)->endOfDay();
            }

            $pipeline = Pipeline::with('stages')->first();

            if (!$pipeline) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pipeline non trouvé'
                ], 404);
            }

            $stageIds = $pipeline->stages->pluck('id');

            // Single grouped query instead of 2N per-stage queries
            $stageStats = PipelineLead::selectRaw('stage_id, COUNT(*) as cnt, SUM(leads.potential_value) as total_value')
                ->join('leads', 'leads.id', '=', 'pipeline_leads.lead_id')
                ->whereIn('stage_id', $stageIds)
                ->when($startDate && $endDate, function ($q) use ($startDate, $endDate) {
                    $q->whereBetween('leads.created_at', [$startDate, $endDate]);
                })
                ->when(!$isAdmin, function ($q) use ($user) {
                    $q->where(function($query) use ($user) {
                        $query->where('leads.assigned_to', $user->id)
                              ->orWhere('leads.created_by_id', $user->id);
                    });
                })
                ->groupBy('stage_id')
                ->get()
                ->keyBy('stage_id');

            $nameToId = $pipeline->stages->pluck('id', 'name');

            $stats = [];
            $totalLeads = 0;
            $potentialValue = 0;
            $wonValue = 0;
            $lostValue = 0;

            foreach ($pipeline->stages as $stage) {
                $s = $stageStats->get($stage->id);
                $count = (int) ($s->cnt ?? 0);
                $sumValue = (float) ($s->total_value ?? 0);

                $stats[$stage->name] = $count;
                $totalLeads += $count;
                $potentialValue += $sumValue;

                if ($stage->name === 'Converti') {
                    $wonValue = $sumValue;
                }
                if ($stage->name === 'Perdu') {
                    $lostValue = $sumValue;
                }
            }

            $converted = $stats['Converti'] ?? 0;
            $conversionRate = $totalLeads > 0 ? round(($converted / $totalLeads) * 100, 2) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'by_stage' => $stats,
                    'total' => $totalLeads,
                    'conversion_rate' => $conversionRate,
                    'lost' => $stats['Perdu'] ?? 0,
                    'negotiating' => $stats['Négociation'] ?? 0,
                    'potential_value' => $potentialValue,
                    'won_value' => $wonValue ?? 0,
                    'lost_value' => $lostValue ?? 0,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('getStats error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Move lead to another stage - VERSION CORRIGÉE
     */
    public function moveLead(Request $request, $leadId)
    {
        try {
            $request->validate([
                'stage_id' => 'required|exists:pipeline_stages,id',
                'description' => 'nullable|string',
                'lost_reason' => 'nullable|string|max:1000'
            ]);

            DB::beginTransaction();

            $lead = Lead::findOrFail($leadId);

            $user = auth()->user();
            if ($user->role !== 'admin' && $lead->assigned_to !== $user->id && $lead->created_by_id !== $user->id) {
                abort(403, 'Unauthorized');
            }

            $newStage = PipelineStage::findOrFail($request->stage_id);

            // Mapping des noms de stages vers les statuts
            $statusMapping = [
                'Nouveau' => 'new',
                'Contacté' => 'contacted',
                'Négociation' => 'negotiation',
                'Converti' => 'converted',
                'Perdu' => 'lost'
            ];
            
            // Mapping inverse pour obtenir le nom du stage à partir du statut
            $stageNameMapping = [
                'new' => 'Nouveau',
                'contacted' => 'Contacté',
                'negotiation' => 'Négociation',
                'converted' => 'Converti',
                'lost' => 'Perdu'
            ];
            
            // Récupérer le nom du stage actuel à partir du statut du lead
            $currentStageName = $stageNameMapping[$lead->status] ?? 'Nouveau';
            
            // Récupérer l'ID du stage actuel
            $currentStage = PipelineStage::where('name', $currentStageName)->first();
            
            $newStatus = $statusMapping[$newStage->name] ?? 'new';
            $oldStatus = $lead->status;
            
            // Vérifier si le statut a vraiment changé
            if ($oldStatus === $newStatus) {
                DB::commit();
                return response()->json([
                    'success' => true,
                    'message' => 'Le lead est déjà dans ce stage'
                ]);
            }
            
            // Mettre à jour le pipeline lead
            PipelineLead::updateOrCreate(
                ['lead_id' => $lead->id],
                [
                    'stage_id' => $newStage->id,
                    'moved_at' => now()
                ]
            );
            
            // Récupérer l'utilisateur connecté
            $userId = auth()->id();
            $user = auth()->user();
            $userName = $user ? ($user->name ?: trim(($user->prenom ?? '') . ' ' . ($user->nom ?? ''))) : 'Système';
            
            // Mettre à jour le lead
            $updateData = [
                'status' => $newStatus,
                'updated_by_id' => $userId
            ];

            if ($newStatus === 'lost') {
                $updateData['lost_reason'] = $request->lost_reason;
            } elseif ($oldStatus === 'lost') {
                $updateData['lost_reason'] = null;
            }

            $lead->update($updateData);

            if ($newStatus === 'converted') {
                app(ObjectiveService::class)->refreshObjectivesForLead($lead);
            }
            
            // Préparer la description détaillée
            $description = $request->description;
            if (!$description) {
                $description = sprintf(
                    "Lead déplacé de '%s' vers '%s' par %s",
                    $currentStageName,
                    $newStage->name,
                    $userName
                );
            } else {
                $description = sprintf(
                    "%s (Déplacement de '%s' vers '%s' par %s)",
                    $request->description,
                    $currentStageName,
                    $newStage->name,
                    $userName
                );
            }
            
            // Enregistrer l'historique avec les bons IDs (CORRECTION ICI)
            PipelineHistory::create([
                'lead_id' => $lead->id,
                'from_stage_id' => $currentStage?->id,  // ⭐ Stage de départ (ancien)
                'to_stage_id' => $newStage->id,        // ⭐ Stage d'arrivée (nouveau)
                'description' => $description,
                'user_id' => $userId
            ]);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Lead déplacé avec succès',
                'data' => [
                    'old_stage' => $currentStageName,
                    'new_stage' => $newStage->name,
                    'user' => $userName,
                    'description' => $description
                ]
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('moveLead error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get lead history - VERSION CORRIGÉE AVEC FORMATAGE
     */
    public function getHistory($leadId)
    {
        try {
            $lead = Lead::findOrFail($leadId);

            $user = auth()->user();
            if ($user->role !== 'admin' && $lead->assigned_to !== $user->id && $lead->created_by_id !== $user->id) {
                abort(403, 'Unauthorized');
            }

            $history = PipelineHistory::with(['fromStage', 'toStage', 'user'])
                ->where('lead_id', $leadId)
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($item) {
                    // Récupérer le nom de l'utilisateur correctement
                    $userName = 'Système';
                    if ($item->user) {
                        $userName = $item->user->name;
                        if (!$userName && ($item->user->prenom || $item->user->nom)) {
                            $userName = trim(($item->user->prenom ?? '') . ' ' . ($item->user->nom ?? ''));
                        }
                        if (!$userName && $item->user->email) {
                            $userName = $item->user->email;
                        }
                    }
                    
                    return [
                        'id' => $item->id,
                        'from_stage_id' => $item->from_stage_id,
                        'to_stage_id' => $item->to_stage_id,
                        'from_stage' => $item->fromStage ? ['name' => $item->fromStage->name] : null,
                        'to_stage' => $item->toStage ? ['name' => $item->toStage->name] : null,
                        'description' => $item->description,
                        'user' => [
                            'id' => $item->user_id,
                            'name' => $userName
                        ],
                        'created_at' => $item->created_at,
                    ];
                });
                
            return response()->json([
                'success' => true,
                'data' => $history
            ]);
            
        } catch (\Exception $e) {
            Log::error('getHistory error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}