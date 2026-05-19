<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\SourceController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Support\Facades\Route;



// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/auth/google', [AuthController::class, 'googleAuth']);

// Routes protégées par token JWT
Route::middleware('auth:api')->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Calendrier
    Route::get('/calendar/events', [CalendarController::class, 'index']);
    Route::post('/calendar/events', [CalendarController::class, 'store']);
    Route::put('/calendar/events/{id}', [CalendarController::class, 'update']);
    Route::delete('/calendar/events/{id}', [CalendarController::class, 'destroy']);
    Route::get('/calendar/events/{id}', [CalendarController::class, 'show']);

    // Leads
    Route::apiResource('/leads', LeadController::class);

    // Clients
    Route::apiResource('/clients', ClientController::class);

    // Catégories, sources, utilisateurs
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/sources', [SourceController::class, 'index']);
    Route::get('/users', [UserController::class, 'index']);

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
     // ========== TICKETS ==========
    Route::get('/tickets/stats', [TicketController::class, 'stats']);
    Route::get('/tickets/recent', [TicketController::class, 'recent']);
    Route::post('/tickets/{id}/messages', [TicketController::class, 'addMessage']);
    Route::patch('/tickets/{id}/status', [TicketController::class, 'updateStatus']);
    Route::apiResource('/tickets', TicketController::class);
});