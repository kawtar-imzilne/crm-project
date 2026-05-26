<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ResetPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public $token;
    public $email;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct(string $token, string $email)
    {
        $this->token = $token;
        $this->email = $email;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $frontend = env('FRONTEND_URL', config('app.url'));
        $url = rtrim($frontend, '/') . '/reset-password?token=' . urlencode($this->token) . '&email=' . urlencode($this->email);

        return $this->subject('Réinitialisation de mot de passe')
                    ->view('emails.reset_password')
                    ->with([
                        'url' => $url,
                        'expires' => config('auth.passwords.users.expire', 60),
                    ]);
    }
}
