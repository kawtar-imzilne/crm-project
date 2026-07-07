<?php

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\CallController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\OnlineStatusController;
use App\Http\Controllers\Api\DemoRequestController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\QuoteController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ObjectiveController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PipelineController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SourceController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\SystemInfoController;
use App\Http\Controllers\Api\TicketCategoryController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\TicketEmailWebhookController;
use App\Http\Controllers\Api\TicketPdfController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\EmailController;
use App\Http\Controllers\Api\GmailAuthController;
use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\Api\ObjectiveTypeController;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/auth/google', [AuthController::class, 'googleAuth']);
// Password reset endpoints (public)
Route::post('/auth/forgot-password', [PasswordResetController::class, 'forgot']);
Route::post('/auth/reset-password', [PasswordResetController::class, 'reset']);
Route::post('/auth/verify-code', [PasswordResetController::class, 'verifyCode']);
Route::post('/auth/reset-password-with-code', [PasswordResetController::class, 'verifyCodeAndReset']);
// Email verification (public)
Route::post('/auth/verify-email', [EmailVerificationController::class, 'verify']);
Route::post('/auth/resend-verification', [EmailVerificationController::class, 'resend']);

// Public system info (used by frontend dashboard)
Route::get('/system-info', [SystemInfoController::class, 'index']);

// Public dashboards for development / anonymous preview (removed)

// Routes protégées par token JWT
Route::middleware(['auth:api', 'locale'])->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::patch('/me/update', [ProfileController::class, 'update']);
    Route::post('/me/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::delete('/me/avatar', [ProfileController::class, 'deleteAvatar']);

    // Paramètres utilisateur (langue, devise, fuseau horaire, format date)
    Route::get('/settings', [SettingsController::class, 'index']);
    Route::put('/settings', [SettingsController::class, 'update']);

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
    Route::get('/clients/{client}/document-counts', [ClientController::class, 'documentCounts']);
    Route::apiResource('/clients', ClientController::class)->where(['client' => '[0-9]+']);

    // Catégories, sources
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/sources', [SourceController::class, 'index']);

    // ========== GESTION DES UTILISATEURS (Admin only via permission) ==========
    Route::middleware('permission:users.view')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::get('/users/{id}', [UserController::class, 'show']);
    });
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{id}', [UserController::class, 'update'])->middleware('permission:users.edit');
    Route::delete('/users/{id}', [UserController::class, 'destroy'])->middleware('permission:users.delete');
    Route::put('/users/{id}/role', [UserController::class, 'updateRole'])->middleware('permission:users.manage_roles');

    // Password reset requests (admin)
    Route::get('/auth/password-reset-requests', [PasswordResetController::class, 'getRequests']);
    Route::post('/auth/admin-change-password', [PasswordResetController::class, 'adminChangePassword']);

    // Rôles et permissions (for admin UI)
    Route::get('/roles', [UserController::class, 'roles']);
    Route::get('/roles/{roleName}/permissions', [UserController::class, 'rolePermissions']);
    Route::put('/roles/{roleName}/permissions', [UserController::class, 'updateRolePermissions'])->middleware('permission:users.manage_roles');
    Route::get('/permissions/all', [UserController::class, 'allPermissions']);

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
    Route::post('subscriptions/{subscription}/generate-invoice', [SubscriptionController::class, 'generateInvoice']);
    Route::post('subscriptions/{subscription}/cancel', [SubscriptionController::class, 'cancel']);
    Route::post('subscriptions/{subscription}/suspend', [SubscriptionController::class, 'suspend']);
    Route::post('subscriptions/{subscription}/resume', [SubscriptionController::class, 'resume']);
    Route::post('subscriptions/{subscription}/renew', [SubscriptionController::class, 'renew']);

    // ========== DEVIS ==========
    Route::apiResource('quotes', QuoteController::class);
    Route::get('quotes/{id}/pdf', [QuoteController::class, 'downloadPdf']);
    Route::post('quotes/{id}/send-email', [QuoteController::class, 'sendEmail']);
    Route::post('quotes/{id}/accept', [QuoteController::class, 'markAccepted']);
    Route::post('quotes/{id}/reject', [QuoteController::class, 'markRejected']);
    Route::post('quotes/{id}/convert', [QuoteController::class, 'convertToSubscription']);
    Route::post('quotes/{id}/convert-to-invoice', [QuoteController::class, 'convertToInvoice']);

    // Factures
    Route::apiResource('invoices', InvoiceController::class);
    Route::get('invoices/{id}/pdf', [InvoiceController::class, 'downloadPdf']);
    Route::post('invoices/{id}/send-email', [InvoiceController::class, 'sendEmail']);
    // Paiements : création sur une facture
    Route::post('invoices/{invoice}/payments', [PaymentController::class, 'store']);
    // Optionnel : liste globale et détail des paiements
    Route::apiResource('payments', PaymentController::class)->only(['index', 'show', 'destroy']);
    Route::patch('payments/{payment}/status', [PaymentController::class, 'updateStatus']);
    // Plans d'abonnement
    Route::get('subscription-plans', function () {
        return \App\Models\SubscriptionPlan::active()->get();
    });

    // Demandes de démo
    Route::apiResource('demo-requests', \App\Http\Controllers\Api\DemoRequestController::class);

    // Produits
    Route::apiResource('products', ProductController::class);
    // Check overdue invoices (for testing)
    Route::get('/check-overdue', [InvoiceController::class, 'checkOverdue']);

    // ========== ANALYTICS ==========
    Route::prefix('analytics')->group(function () {
        Route::get('/kpi-summary', [AnalyticsController::class, 'kpiSummary']);
        Route::get('/revenue-evolution', [AnalyticsController::class, 'revenueEvolution']);
        Route::get('/subscription-growth', [AnalyticsController::class, 'subscriptionGrowth']);
        Route::get('/invoice-status-distribution', [AnalyticsController::class, 'invoiceStatusDistribution']);
        Route::get('/payment-methods-distribution', [AnalyticsController::class, 'paymentMethodsDistribution']);
        Route::get('/subscription-types-distribution', [AnalyticsController::class, 'subscriptionTypesDistribution']);
        Route::get('/revenue-by-customer', [AnalyticsController::class, 'revenueByCustomer']);
        Route::post('/send-reminder', [AnalyticsController::class, 'sendReminder']);
    });
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read/{id}', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
    Route::post('/test-notification', function (NotificationService $ns) {
        $ns->send(auth()->id(), '🔔 Notification test', 'Ceci est une notification de test générée manuellement.', 'test', null, null);

        return response()->json(['message' => 'Notification créée']);
    });
    // ========== TICKETS ==========
    Route::get('/tickets/stats', [TicketController::class, 'stats']);
    Route::get('/tickets/recent', [TicketController::class, 'recent']);
    Route::get('/tickets/{ticket}/timeline', [TicketController::class, 'timeline']);
    Route::post('/tickets/{ticket}/send-solution', [TicketController::class, 'sendSolution']);
    Route::post('/tickets/{ticket}/reply', [TicketController::class, 'addReply']);
    Route::post('/tickets/{ticket}/notes', [TicketController::class, 'addMessage']);
    Route::post('/tickets/{ticket}/messages', [TicketController::class, 'addMessage']);
    Route::post('/tickets/{ticket}/attachments', [TicketController::class, 'attach']);
    Route::patch('/tickets/{ticket}/status', [TicketController::class, 'updateStatus']);
    Route::get('/tickets/{ticket}/export/pdf', [TicketPdfController::class, 'exportPdf']);
    Route::apiResource('/tickets', TicketController::class);
    Route::get('/ticket-categories', [TicketCategoryController::class, 'index']);
    Route::apiResource('/ticket-categories', TicketCategoryController::class)->except(['index']);
    // Ajoute cette route
    Route::post('/objectives/refresh-all', [ObjectiveController::class, 'refreshAll']);

    // ========== MESSAGERIE ==========
    Route::get('/messaging/users', [UserController::class, 'messagingUsers'])->middleware('permission:messaging.view');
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
    Route::get('/conversations/{conversation}/export', [ConversationController::class, 'exportConversation']);
    Route::get('/conversations/{conversation}/export-pdf', [ConversationController::class, 'exportConversationPdf']);

    // ========== PRÉSENCE EN LIGNE ==========
    Route::post('/online/heartbeat', [OnlineStatusController::class, 'heartbeat']);
    Route::post('/online/offline', [OnlineStatusController::class, 'goOffline']);

    // ========== APPELS VOCAUX / VIDÉO ==========
    Route::post('/calls/offer', [CallController::class, 'offer']);
    Route::post('/calls/answer', [CallController::class, 'answer']);
    Route::post('/calls/ice-candidate', [CallController::class, 'iceCandidate']);
    Route::post('/calls/hangup', [CallController::class, 'hangup']);

    // ========== GMAIL OAUTH ==========
    Route::get('/gmail/auth/redirect', [GmailAuthController::class, 'redirect']);
    Route::post('/gmail/auth/callback', [GmailAuthController::class, 'callback']);
    Route::post('/gmail/auth/disconnect', [GmailAuthController::class, 'disconnect']);
    Route::get('/gmail/auth/status', [GmailAuthController::class, 'status']);

    // ========== EMAILS ==========
    Route::get('/emails/inbox', [EmailController::class, 'inbox']);
    Route::get('/emails/sent', [EmailController::class, 'sent']);
    Route::get('/emails/unread-count', [EmailController::class, 'unreadCount']);
    Route::get('/emails/status-counts', [EmailController::class, 'statusCounts']);
    Route::post('/emails/sync', [EmailController::class, 'sync']);
    Route::post('/emails/send-direct', [EmailController::class, 'sendDirect']);
    Route::get('/emails/{email}', [EmailController::class, 'show']);
    Route::post('/emails/{email}/read', [EmailController::class, 'markAsRead']);
    Route::post('/emails/{email}/unread', [EmailController::class, 'markAsUnread']);
    Route::put('/emails/{email}/status', [EmailController::class, 'updateStatus']);
    Route::post('/tickets/{ticket}/send-email', [EmailController::class, 'sendEmail']);
    Route::get('/tickets/{ticket}/emails', [EmailController::class, 'ticketEmails']);

    // ========== ACTIVITY LOGS (Admin only) ==========
    Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    Route::get('/activity-logs/ticket/{ticketId}', [ActivityLogController::class, 'ticketLogs']);

    Route::get('/test-email', function () {

        Mail::raw('Test Email CRM', function ($message) {

            $message->to('fouajsalma40@gmail.com');
            $message->subject('Test  bonjour Laravel Email');

        });

        return 'Email sent';
    });

});

// Inbound email webhook for ticket replies (provider/webhook integration)
Route::post('/tickets/webhooks/inbound-email', [TicketEmailWebhookController::class, 'store']);

// Gmail OAuth callback (no auth - Google redirects here directly)
Route::get('/gmail/auth/callback-url', [GmailAuthController::class, 'callbackUrl']);

// Google Pub/Sub push notification endpoint (no auth - Google pushes here)
Route::post('/gmail/webhook/push', [\App\Http\Controllers\Api\GmailPushWebhookController::class, 'push']);
Route::get('/gmail/webhook/push', [\App\Http\Controllers\Api\GmailPushWebhookController::class, 'verify']);

