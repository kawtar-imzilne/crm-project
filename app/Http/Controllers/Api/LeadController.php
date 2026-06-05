<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lead;
use App\Models\PipelineStage;
use App\Models\PipelineLead;
use Illuminate\Support\Facades\Auth;

class LeadController extends Controller
{
    public function index(Request $request)
    {
        $query = Lead::with([
            'category',
            'source',
            'assignedTo',
            'createdBy',  // ⭐ AJOUTER
            'updatedBy'   // ⭐ AJOUTER
        ]);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->city) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        if ($request->priority) {
            $query->where('priority', $request->priority);
        }

        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:255',
            'contact_name' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'phone' => 'nullable|string|max:20',
            'priority' => 'required|in:low,medium,high',
            'status' => 'required|in:new,contacted,negotiation,converted,lost',
            'interest_level' => 'nullable|in:high,medium,low',
            'potential_value' => 'nullable|numeric|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'source_id' => 'nullable|exists:lead_sources,id',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        // ⭐ AJOUTER L'UTILISATEUR CONNECTÉ COMME CRÉATEUR
        $validated['created_by_id'] = Auth::id();
        
        $lead = Lead::create($validated);

        $statusMapping = [
            'new' => 'Nouveau',
            'contacted' => 'Contacté',
            'negotiation' => 'Négociation',
            'converted' => 'Converti',
            'lost' => 'Perdu'
        ];

        $stageName = $statusMapping[$validated['status']] ?? 'Nouveau';
        $pipelineStage = PipelineStage::where('name', $stageName)->first();

        if ($pipelineStage) {
            PipelineLead::updateOrCreate(
                ['lead_id' => $lead->id],
                [
                    'stage_id' => $pipelineStage->id,
                    'moved_at' => now()
                ]
            );
        }

        // ⭐ RECHARGER AVEC LES RELATIONS
        $lead->load(['createdBy', 'assignedTo', 'category', 'source']);

        return response()->json([
            'success' => true,
            'message' => 'Lead created successfully',
            'data' => $lead
        ], 201);
    }

    public function show($id)
    {
        $lead = Lead::with([
            'category',
            'source',
            'assignedTo',
            'createdBy',  // ⭐ AJOUTER
            'updatedBy'   // ⭐ AJOUTER
        ])->findOrFail($id);
        
        $leadArray = $lead->toArray();
        $leadArray['assigned_to_name'] = optional($lead->assignedTo)->name;
        
        return response()->json([
            'success' => true,
            'data' => $leadArray
        ]);
    }

    public function update(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);
        
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'city' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:255',
            'contact_name' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'phone' => 'nullable|string|max:20',
            'priority' => 'sometimes|in:low,medium,high',
            'status' => 'sometimes|in:new,contacted,negotiation,converted,lost',
            'interest_level' => 'nullable|in:high,medium,low',
            'potential_value' => 'nullable|numeric|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'source_id' => 'nullable|exists:lead_sources,id',
            'assigned_to' => 'nullable|exists:users,id',
        ]);
        
        // ⭐ AJOUTER LE MODIFICATEUR
        $validated['updated_by_id'] = Auth::id();
        
        $lead->update($validated);

        if (isset($validated['status'])) {
            $statusMapping = [
                'new' => 'Nouveau',
                'contacted' => 'Contacté',
                'negotiation' => 'Négociation',
                'converted' => 'Converti',
                'lost' => 'Perdu'
            ];

            $stageName = $statusMapping[$validated['status']] ?? 'Nouveau';
            $pipelineStage = PipelineStage::where('name', $stageName)->first();

            if ($pipelineStage) {
                PipelineLead::updateOrCreate(
                    ['lead_id' => $lead->id],
                    [
                        'stage_id' => $pipelineStage->id,
                        'moved_at' => now()
                    ]
                );
            }
        }
        
        // ⭐ RECHARGER AVEC LES RELATIONS
        $lead->load(['createdBy', 'updatedBy', 'assignedTo', 'category', 'source']);

        return response()->json([
            'success' => true,
            'message' => 'Lead updated successfully',
            'data' => $lead
        ]);
    }

    public function destroy($id)
    {
        $lead = Lead::findOrFail($id);
        $lead->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lead deleted successfully'
        ]);
    }
}