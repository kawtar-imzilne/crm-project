<?php

namespace App\Http\Controllers\Api;

use App\Models\Ticket;
use App\Models\Client;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller; // Ajoutez cette ligne si manquante

class TicketController extends Controller
{
    /**
     * Afficher un ticket spécifique avec tous ses détails
     * (Cette méthode manque dans votre code)
     */
    public function show($id)
    {
        $ticket = Ticket::with(['client', 'assignedTo', 'messages.sender'])
            ->findOrFail($id);
        
        return response()->json($ticket);
    }

    /**
     * Créer un nouveau ticket
     * (Cette méthode manque dans votre code)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'subject' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'required|in:low,medium,high',
            'category' => 'required|string',
            'assigned_to' => ['nullable', 'exists:users,id', function ($attribute, $value, $fail) {
                if ($value) {
                    $user = \App\Models\User::find($value);
                    if (!$user || (!in_array($user->role, ['admin', 'super_admin']) && !str_contains($user->role, 'support'))) {
                        $fail('Seul un administrateur ou un agent de support peut être assigné à ce ticket.');
                    }
                }
            }],
        ]);
        
        // Générer le numéro de ticket automatiquement
        $lastTicket = Ticket::orderBy('id', 'desc')->first();
        $nextNumber = $lastTicket ? intval(substr($lastTicket->ticket_number, 3)) + 1 : 1;
        $validated['ticket_number'] = 'TK-' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
        $validated['status'] = 'open';
        
        $ticket = Ticket::create($validated);
        
        return response()->json($ticket->load(['client', 'assignedTo']), 201);
    }

    /**
     * Mettre à jour un ticket
     * (Cette méthode manque dans votre code)
     */
    public function update(Request $request, $id)
    {
        $ticket = Ticket::findOrFail($id);
        
        $validated = $request->validate([
            'subject' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:open,in_progress,resolved',
            'priority' => 'sometimes|in:low,medium,high',
            'category' => 'sometimes|string',
            'assigned_to' => ['nullable', 'exists:users,id', function ($attribute, $value, $fail) {
                if ($value) {
                    $user = \App\Models\User::find($value);
                    if (!$user || (!in_array($user->role, ['admin', 'super_admin']) && !str_contains($user->role, 'support'))) {
                        $fail('Seul un administrateur ou un agent de support peut être assigné à ce ticket.');
                    }
                }
            }],
        ]);
        
        // Si le statut passe à résolu, ajouter la date de résolution
        if (isset($validated['status']) && $validated['status'] === 'resolved' && $ticket->status !== 'resolved') {
            $validated['resolved_at'] = now();
        }
        
        $ticket->update($validated);
        
        return response()->json($ticket->load(['client', 'assignedTo']));
    }

    /**
     * Supprimer un ticket
     * (Cette méthode manque dans votre code)
     */
    public function destroy($id)
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->delete();
        
        return response()->json(['message' => 'Ticket supprimé avec succès']);
    }

    // ========== VOS MÉTHODES EXISTANTES CI-DESSOUS ==========
    
    /**
     * Récupérer les statistiques des tickets
     */
    public function stats()
    {
        $total = Ticket::count();
        $open = Ticket::where('status', 'open')->count();
        $inProgress = Ticket::where('status', 'in_progress')->count();
        $resolved = Ticket::where('status', 'resolved')->count();
        
        return response()->json([
            'total' => $total,
            'open' => $open,
            'in_progress' => $inProgress,
            'resolved' => $resolved,
            'open_percentage' => $total > 0 ? round(($open / $total) * 100) : 0,
            'in_progress_percentage' => $total > 0 ? round(($inProgress / $total) * 100) : 0,
            'resolved_percentage' => $total > 0 ? round(($resolved / $total) * 100) : 0,
        ]);
    }

    /**
     * Récupérer les tickets récents
     */
    public function recent(Request $request)
    {
        $limit = $request->get('limit', 5);
        
        $tickets = Ticket::with(['client', 'assignedTo'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
            
        return response()->json($tickets);
    }

    /**
     * Mettre à jour le statut d'un ticket
     */
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:open,in_progress,resolved'
        ]);
        
        $ticket = Ticket::findOrFail($id);
        
        if ($validated['status'] === 'resolved' && $ticket->status !== 'resolved') {
            $ticket->resolved_at = now();
        }
        
        $ticket->status = $validated['status'];
        $ticket->save();
        
        return response()->json($ticket->load(['client', 'assignedTo']));
    }

    /**
     * Ajouter un message à un ticket
     */
    public function addMessage(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string',
            'sender_id' => 'required|integer',
            'sender_type' => 'required|string|in:user,client',
        ]);
        
        $ticket = Ticket::findOrFail($id);
        
        $message = $ticket->messages()->create([
            'message' => $validated['message'],
            'sender_id' => $validated['sender_id'],
            'sender_type' => $validated['sender_type'] === 'user' ? 'App\Models\User' : 'App\Models\Client',
        ]);
        
        $message->load('sender');
        
        return response()->json($message, 201);
    }

    /**
     * Récupérer tous les tickets avec filtres et statistiques
     */
    public function index(Request $request)
    {
        $query = Ticket::with(['client', 'assignedTo']);
        
        // Filtres
        if ($request->status) {
            $query->where('status', $request->status);
        }
        
        if ($request->priority) {
            $query->where('priority', $request->priority);
        }
        
        if ($request->category) {
            $query->where('category', $request->category);
        }
        
        if ($request->assigned_to) {
            $query->where('assigned_to', $request->assigned_to);
        }
        
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('subject', 'like', "%{$request->search}%")
                  ->orWhere('ticket_number', 'like', "%{$request->search}%")
                  ->orWhereHas('client', function($cq) use ($request) {
                      $cq->where('name', 'like', "%{$request->search}%");
                  });
            });
        }
        
        $perPage = $request->per_page ?? 10;
        $tickets = $query->orderBy('created_at', 'desc')->paginate($perPage);
        
        // Statistiques
        $stats = [
            'total' => Ticket::count(),
            'open' => Ticket::where('status', 'open')->count(),
            'in_progress' => Ticket::where('status', 'in_progress')->count(),
            'resolved' => Ticket::where('status', 'resolved')->count(),
        ];
        
        // Tickets récents (5 derniers)
        $recentTickets = Ticket::with(['client', 'assignedTo'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
        
        return response()->json([
            'data' => $tickets->items(),
            'meta' => [
                'current_page' => $tickets->currentPage(),
                'last_page' => $tickets->lastPage(),
                'per_page' => $tickets->perPage(),
                'total' => $tickets->total(),
            ],
            'stats' => $stats,
            'recent_tickets' => $recentTickets
        ]);
    }
}