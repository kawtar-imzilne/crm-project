<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class VerifyEmailMail extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $url;

    public function __construct(User $user, string $token)
    {
        $this->user = $user;
        $frontend = env('FRONTEND_URL', config('app.url'));
        $this->url = rtrim($frontend, '/') . '/verify-email?token=' . urlencode($token) . '&email=' . urlencode($user->email);
    }

    public function build()
    {
        return $this->subject('Confirmez votre adresse email')
                    ->view('emails.verify_email');
    }
}
