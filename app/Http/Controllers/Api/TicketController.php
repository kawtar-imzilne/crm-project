<?php
// app/Http/Controllers/Api/TicketController.php

namespace App\Http\Controllers\Api;
use App\Mail\TicketSolutionMail;
use App\Models\Ticket;
use App\Models\Client;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Http\Controllers\Controller;

class TicketController extends Controller
{
    /**
     * Liste des tickets (avec filtres selon rôle)
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Ticket::with(['client', 'creator', 'assignedTo', 'resolver']);
        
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
        
        // Si support simple, voir seulement ses tickets assignés
        if ($user->role === 'support') {
            $query->where('assigned_to', $user->id);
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
        
        $tickets = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 10);
        
        // Statistiques
        $stats = [
            'total' => Ticket::count(),
            'open' => Ticket::where('status', 'open')->count(),
            'in_progress' => Ticket::where('status', 'in_progress')->count(),
            'resolved' => Ticket::where('status', 'resolved')->count(),
        ];
        
        return response()->json([
            'data' => $tickets->items(),
            'meta' => [
                'current_page' => $tickets->currentPage(),
                'last_page' => $tickets->lastPage(),
                'per_page' => $tickets->perPage(),
                'total' => $tickets->total(),
            ],
            'stats' => $stats
        ]);
    }

    /**
     * Créer un ticket (par support après appel client)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'subject' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'required|in:low,medium,high,urgent',
            'category' => 'required|string',
            'assigned_to' => 'nullable|exists:users,id',
        ]);
        
        $user = auth()->user();
        
        $ticket = Ticket::create([
            'client_id' => $validated['client_id'],
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'priority' => $validated['priority'],
            'category' => $validated['category'],
            'status' => 'open',
            'created_by' => $user->id,
            'created_by_type' => $user->role === 'client' ? 'client' : 'support',
            'assigned_to' => $validated['assigned_to'] ?? null,
        ]);
        
        return response()->json($ticket->load(['client', 'creator', 'assignedTo']), 201);
    }

    /**
     * Détail d'un ticket
     */
    public function show($id)
    {
        $ticket = Ticket::with(['client', 'creator', 'assignedTo', 'resolver', 'messages.sender'])
            ->findOrFail($id);
        
        return response()->json($ticket);
    }

    /**
     * Mettre à jour un ticket (statut, priorité, assignation)
     */
    public function update(Request $request, $id)
    {
        $ticket = Ticket::findOrFail($id);
        $user = auth()->user();
        
        $validated = $request->validate([
            'status' => 'sometimes|in:open,in_progress,resolved,closed',
            'priority' => 'sometimes|in:low,medium,high,urgent',
            'assigned_to' => 'nullable|exists:users,id',
            'solution' => 'nullable|string',
        ]);
        
        $ticket->update($validated);
        
        return response()->json($ticket->load(['client', 'creator', 'assignedTo', 'resolver']));
    }

    /**
     * Envoyer la solution au client par EMAIL
     */
   // Modifier la méthode sendSolution
public function sendSolution(Request $request, $id)
{
    $validated = $request->validate([
        'solution' => 'required|string',
    ]);
    
    $ticket = Ticket::with('client')->findOrFail($id);
    $user = auth()->user();
    
    // Sauvegarder la solution
    $ticket->update([
        'solution' => $validated['solution'],
        'status' => 'resolved',
        'resolved_by' => $user->id,
        'resolved_at' => now(),
        'email_sent_at' => now(),
    ]);
    
    // Envoyer l'email avec Mailable
    try {
        Mail::to($ticket->client->contact_email)->send(new TicketSolutionMail($ticket, $validated['solution']));
        
        return response()->json([
            'message' => 'Solution envoyée par email au client',
            'ticket' => $ticket
        ]);
    } catch (\Exception $e) {
        \Log::error('Erreur envoi email: ' . $e->getMessage());
        
        return response()->json([
            'message' => 'Ticket résolu mais email non envoyé: ' . $e->getMessage(),
            'ticket' => $ticket
        ], 500);
    }
}

    /**
     * Ajouter un message interne (visible seulement dans le CRM)
     */
    public function addMessage(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string',
        ]);
        
        $ticket = Ticket::findOrFail($id);
        
        $message = $ticket->messages()->create([
            'message' => $validated['message'],
            'sender_id' => auth()->id(),
            'sender_type' => 'App\Models\User',
            'is_internal' => true, // Message interne, pas envoyé au client
        ]);
        
        return response()->json($message->load('sender'), 201);
    }

    /**
     * Supprimer un ticket (admin seulement)
     */
    public function destroy($id)
    {
        $user = auth()->user();
        
        if (!in_array($user->role, ['admin', 'super_admin'])) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }
        
        $ticket = Ticket::findOrFail($id);
        $ticket->delete();
        
        return response()->json(['message' => 'Ticket supprimé']);
    }

    /**
     * Statistiques pour dashboard
     */
    public function stats()
    {
        $user = auth()->user();
        
        $query = Ticket::query();
        
        if ($user->role === 'support') {
            $query->where('assigned_to', $user->id);
        }
        
        return response()->json([
            'total' => $query->count(),
            'open' => (clone $query)->where('status', 'open')->count(),
            'in_progress' => (clone $query)->where('status', 'in_progress')->count(),
            'resolved' => (clone $query)->where('status', 'resolved')->count(),
            'my_tickets' => Ticket::where('assigned_to', $user->id)->count(),
        ]);
    }
}