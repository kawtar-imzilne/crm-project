<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lead;
use App\Mail\LeadAssignedMail;
use App\Models\PipelineLead;
use App\Models\PipelineStage;
use App\Services\NotificationService;
use App\Services\ObjectiveService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\LeadsExport;
use App\Exports\LeadTemplateExport;
use App\Imports\LeadsImport;

class LeadController extends Controller
{
    protected NotificationService $notifications;

    public function __construct(NotificationService $notifications)
    {
        $this->notifications = $notifications;
    }

    public function index(Request $request)
    {
        $user = auth()->user();
        $isAdmin = $user->role === 'admin';

        $query = Lead::with([
            'category',
            'source',
            'assignedTo',
            'createdBy',  // ⭐ AJOUTER
            'updatedBy'   // ⭐ AJOUTER
        ]);

        if (!$isAdmin) {
            $query->ownedBy($user);
        }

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
            'lost_reason' => 'nullable|string|max:1000',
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

        // ⭐ ENVOYER EMAIL À L'ASSIGNÉ
        if ($lead->assignedTo) {
            Mail::to($lead->assignedTo->email)->send(new LeadAssignedMail($lead));
            $this->notifications->send(
                $lead->assignedTo->id,
                'Nouveau lead assigné',
                "Le lead {$lead->name} vous a été assigné.",
                'lead_assigned',
                'lead',
                $lead->id
            );
        }

        $creatorName = auth()->user() ? trim(auth()->user()->prenom . ' ' . auth()->user()->nom) : 'Quelqu\'un';
        $this->notifications->send(
            auth()->id(),
            'Lead créé',
            "Vous avez créé le lead {$lead->name}.",
            'lead_created',
            'lead',
            $lead->id
        );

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

        $user = auth()->user();
        if ($user->role !== 'admin' && $lead->assigned_to !== $user->id && $lead->created_by_id !== $user->id) {
            abort(403, 'Unauthorized');
        }
        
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

        $user = auth()->user();
        if ($user->role !== 'admin' && $lead->assigned_to !== $user->id && $lead->created_by_id !== $user->id) {
            abort(403, 'Unauthorized');
        }
        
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
            'lost_reason' => 'nullable|string|max:1000',
        ]);
        
        // ⭐ AJOUTER LE MODIFICATEUR
        $validated['updated_by_id'] = Auth::id();

        $originalStatus = $lead->status;
        
        if (isset($validated['status']) && $validated['status'] !== 'lost') {
            $validated['lost_reason'] = null;
        }
        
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

            if ($validated['status'] === 'converted') {
                app(ObjectiveService::class)->refreshObjectivesForLead($lead);
            }
        }
        
        // ⭐ NOTIFICATION CHANGEMENT STATUT
        if (isset($validated['status']) && $validated['status'] !== $originalStatus) {
            $statusLabels = ['new' => 'Nouveau', 'contacted' => 'Contacté', 'negotiation' => 'Négociation', 'converted' => 'Converti', 'lost' => 'Perdu'];
            $newLabel = $statusLabels[$validated['status']] ?? $validated['status'];
            $this->notifications->send(
                auth()->id(),
                'Statut lead mis à jour',
                "Le lead {$lead->name} est maintenant: {$newLabel}.",
                'lead_status_updated',
                'lead',
                $lead->id
            );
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

        $user = auth()->user();
        if ($user->role !== 'admin' && $lead->assigned_to !== $user->id && $lead->created_by_id !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $lead->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lead deleted successfully'
        ]);
    }
 // exporter les leads vers un fichier Excel
   public function export(Request $request)
    {
        try {
            $filters = $request->only(['status', 'city', 'priority', 'search']);
            $export = new LeadsExport($filters);
            
            return Excel::download($export, 'leads_' . date('Y-m-d_His') . '.xlsx');
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'export: ' . $e->getMessage()
            ], 500);
        }
    }
    

      //  importer les leads depuis un fichier Excel
    public function downloadTemplate()
    {
        return Excel::download(new LeadTemplateExport(), 'lead_template.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,csv,xls|max:10240'
        ]);
        
        try {
            $import = new LeadsImport();
            Excel::import($import, $request->file('file'));
            
            $message = "{$import->importedCount} lead(s) importé(s) avec succès.";
            
            if (count($import->errors) > 0) {
                return response()->json([
                    'message' => $message . ' Mais ' . count($import->errors) . ' erreur(s) rencontrée(s).',
                    'imported_count' => $import->importedCount,
                    'errors' => $import->errors
                ], 207);
            }
            
            return response()->json([
                'message' => $message,
                'imported_count' => $import->importedCount
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'import: ' . $e->getMessage()
            ], 500);
        }
    }
}