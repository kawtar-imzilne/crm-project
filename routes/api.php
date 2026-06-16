<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\SourceController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ObjectiveController;
use App\Http\Controllers\Api\PipelineController;
use App\Http\Controllers\Api\ActivityController;

use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\CallController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ObjectiveTypeController;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Route;
    use Illuminate\Support\Facades\Mail;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Api\ProfileController;




// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/auth/google', [AuthController::class, 'googleAuth']);
// Password reset endpoints (public)
Route::post('/auth/forgot-password', [PasswordResetController::class, 'forgot']);
Route::post('/auth/reset-password', [PasswordResetController::class, 'reset']);
// Email verification (public)
Route::post('/auth/verify-email', [App\Http\Controllers\Auth\EmailVerificationController::class, 'verify']);
Route::post('/auth/resend-verification', [App\Http\Controllers\Auth\EmailVerificationController::class, 'resend']);

// Public system info (used by frontend dashboard)
Route::get('/system-info', [App\Http\Controllers\Api\SystemInfoController::class, 'index']);

// Routes protégées par token JWT
Route::middleware('auth:api')->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::patch('/me/update', [ProfileController::class, 'update']);
    Route::post('/me/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::delete('/me/avatar', [ProfileController::class, 'deleteAvatar']);

    // Calendrier
    Route::get('/calendar/events', [CalendarController::class, 'index']);
    Route::post('/calendar/events', [CalendarController::class, 'store']);
    Route::put('/calendar/events/{id}', [CalendarController::class, 'update']);
    Route::delete('/calendar/events/{id}', [CalendarController::class, 'destroy']);
    Route::get('/calendar/events/{id}', [CalendarController::class, 'show']);

    // Leads
    Route::get('/leads/export', [LeadController::class, 'export']);
    Route::post('/leads/import', [LeadController::class, 'import']);
    Route::get('/leads/template', [LeadController::class, 'downloadTemplate']);
    Route::apiResource('/leads', LeadController::class)->where(['lead' => '[0-9]+']);


    // Clients
    Route::get('/clients/export', [ClientController::class, 'export']);
    Route::post('/clients/import', [ClientController::class, 'import']);
    Route::get('/clients/template', [ClientController::class, 'downloadTemplate']);
    Route::apiResource('/clients', ClientController::class)->where(['client' => '[0-9]+']);

    // Catégories, sources, utilisateurs
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/sources', [SourceController::class, 'index']);
    Route::get('/users', [UserController::class, 'index']);

        // Routes Pipeline
        
    Route::get('/pipeline', [PipelineController::class, 'index']);
    Route::put('/pipeline/leads/{leadId}/move', [PipelineController::class, 'moveLead']);
    Route::get('/pipeline/leads/{leadId}/history', [PipelineController::class, 'getHistory']);
    Route::get('/pipeline/stats', [PipelineController::class, 'getStats']);

    // Objectifs commerciaux
    Route::get('/objectives/evolution', [ObjectiveController::class, 'evolution']);
    Route::get('/objectives/stats', [ObjectiveController::class, 'stats']);
    Route::get('/objectives/{id}/data', [ObjectiveController::class, 'data']);
    Route::get('/objectives/{id}/contributions', [ObjectiveController::class, 'contributions']);
    Route::apiResource('/objectives', ObjectiveController::class);

    // Types d'objectifs (admin)
    Route::get('/objective-types', [ObjectiveTypeController::class, 'index']);
    Route::get('/objective-types/all', [ObjectiveTypeController::class, 'all']);
    Route::post('/objective-types', [ObjectiveTypeController::class, 'store']);
    Route::put('/objective-types/{objectiveType}', [ObjectiveTypeController::class, 'update']);
    Route::delete('/objective-types/{objectiveType}', [ObjectiveTypeController::class, 'destroy']);

// Activities routes

    // Activities
    Route::get('/activities', [ActivityController::class, 'index']);
    Route::post('/activities', [ActivityController::class, 'store']);
    Route::get('/activities/stats', [ActivityController::class, 'stats']);
    Route::get('/activities/pending', [ActivityController::class, 'pending']);
    Route::get('/activities/calendar-events', [ActivityController::class, 'calendarEvents']);
    Route::put('/activities/{id}/status', [ActivityController::class, 'updateStatus']);
    Route::delete('/activities/{id}', [ActivityController::class, 'destroy']);
    
    // Lead specific activities
    Route::get('/leads/{lead}/activities', [ActivityController::class, 'leadActivities']);

    // Client specific activities
    Route::get('/clients/{client}/activities', [ActivityController::class, 'clientActivities']);

    // Dashboard aggregator
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/team', [DashboardController::class, 'team']);
    Route::get('/dashboard/team/{id}', [DashboardController::class, 'teamMember']);

    // ========== ABONNEMENTS & FACTURES & PAIEMENTS ==========
    // Abonnements (avec items)
    Route::apiResource('subscriptions', SubscriptionController::class);
    Route::get('subscriptions/{subscriptionId}/items', [SubscriptionController::class, 'getItems']);
    Route::post('subscriptions/{subscriptionId}/items', [SubscriptionController::class, 'addItem']);
    Route::put('subscriptions/{subscriptionId}/items/{itemId}', [SubscriptionController::class, 'updateItem']);
    Route::delete('subscriptions/{subscriptionId}/items/{itemId}', [SubscriptionController::class, 'removeItem']);
    
    // Opérations spéciales sur abonnements
    Route::post('subscriptions/{id}/generate-invoice', [SubscriptionController::class, 'generateInvoice']);
    Route::post('subscriptions/{id}/cancel', [SubscriptionController::class, 'cancel']);
    
    // Factures
    Route::apiResource('invoices', InvoiceController::class);
    // Paiements : création sur une facture
    Route::post('invoices/{invoice}/payments', [PaymentController::class, 'store']);
    // Optionnel : liste globale et détail des paiements
    Route::apiResource('payments', PaymentController::class)->only(['index', 'show', 'destroy']);
    // Produits
    Route::apiResource('products', ProductController::class);
    // Check overdue invoices (for testing)
    Route::get('/check-overdue', [InvoiceController::class, 'checkOverdue']);
    Route::get('/notifications', [App\Http\Controllers\Api\NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read/{id}', [App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
    Route::post('/notifications/read-all', [App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications/{id}', [App\Http\Controllers\Api\NotificationController::class, 'destroy']);
    Route::post('/test-notification', function (NotificationService $ns) {
        $ns->send(auth()->id(), '🔔 Notification test', 'Ceci est une notification de test générée manuellement.', 'test', null, null);
        return response()->json(['message' => 'Notification créée']);
    });
     // ========== TICKETS ==========
    Route::get('/tickets/stats', [TicketController::class, 'stats']);
    Route::get('/tickets/recent', [TicketController::class, 'recent']);
    Route::post('/tickets/{id}/messages', [TicketController::class, 'addMessage']);
    Route::patch('/tickets/{id}/status', [TicketController::class, 'updateStatus']);
    Route::apiResource('/tickets', TicketController::class);
    // Ajoute cette route
Route::post('/objectives/refresh-all', [ObjectiveController::class, 'refreshAll']);

    // ========== MESSAGERIE ==========
    Route::get('/conversations/unread-count', [ConversationController::class, 'unreadCount']);
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
    Route::put('/conversations/{conversation}', [ConversationController::class, 'update']);
    Route::delete('/conversations/{conversation}', [ConversationController::class, 'destroy']);
    Route::patch('/conversations/{conversation}/read', [ConversationController::class, 'markAsRead']);
    Route::post('/conversations/{conversation}/participants', [ConversationController::class, 'addParticipants']);
    Route::delete('/conversations/{conversation}/participants', [ConversationController::class, 'removeParticipant']);
    Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
    Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);
    Route::patch('/conversations/{conversation}/messages/{message}/read', [MessageController::class, 'markAsRead']);

    // ========== APPELS VOCAUX / VIDÉO ==========
    Route::post('/calls/offer', [CallController::class, 'offer']);
    Route::post('/calls/answer', [CallController::class, 'answer']);
    Route::post('/calls/ice-candidate', [CallController::class, 'iceCandidate']);
    Route::post('/calls/hangup', [CallController::class, 'hangup']);

Route::get('/test-email', function () {

    Mail::raw('Test Email CRM', function ($message) {

        $message->to('fouajsalma40@gmail.com');
        $message->subject('Test  bonjour Laravel Email');

    });

    return 'Email sent';
});
});
