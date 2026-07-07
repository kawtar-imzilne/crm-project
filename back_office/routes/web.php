<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Mail;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', function () {
    return response()->json(['message' => 'Unauthenticated. Please login via /api/login'], 401);
})->name('login');


Route::get('/test-mail', function () {
    Mail::raw('Hello SMTP test', function ($msg) {
        $msg->to('fouajsalma40@gmail.com')
            ->subject('i missed your voice talk and i want to hear it again bae 😘');
    });

    return 'Mail sent';
});

Route::get('/test-email-template', function () {
    $htmlBody = view('emails.ticket-created', [
        'clientName' => 'Test Client',
        'ticket' => (object)[
            'ticket_number' => 'TKT-001',
            'subject' => 'Sujet de test',
            'created_at' => now(),
        ],
        'agentName' => 'Agent Test',
        'attachments' => collect(),
    ])->render();

    Mail::html($htmlBody, function ($message) {
        $message->to('fouajsalma40@gmail.com')
            ->subject('Test email template with logo');
    });

    return 'Email sent with logo template';
});