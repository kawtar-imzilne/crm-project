<?php
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CalendarController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\SourceController;
use App\Http\Controllers\Api\UserController;
 use App\Http\Controllers\Api\PipelineController;
use App\Http\Controllers\Api\ActivityController;


Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/auth/google', [AuthController::class, 'googleAuth']);

Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    
    // Calendar routes
    Route::get('/calendar/events', [CalendarController::class, 'index']);
    Route::post('/calendar/events', [CalendarController::class, 'store']);
    Route::put('/calendar/events/{id}', [CalendarController::class, 'update']);
    Route::delete('/calendar/events/{id}', [CalendarController::class, 'destroy']);
    Route::get('/calendar/events/{id}', [CalendarController::class, 'show']);

    // Leads routes
    Route::apiResource('/leads', LeadController::class);

    // Other protected routes
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/sources', [SourceController::class, 'index']);
    Route::get('/users', [UserController::class, 'index']);

        // Routes Pipeline
        
    Route::get('/pipeline', [PipelineController::class, 'index']);
    Route::put('/pipeline/leads/{leadId}/move', [PipelineController::class, 'moveLead']);
    Route::get('/pipeline/leads/{leadId}/history', [PipelineController::class, 'getHistory']);
    Route::get('/pipeline/stats', [PipelineController::class, 'getStats']);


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

});

