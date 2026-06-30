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
    public $requestOnly;

    public function __construct(string $token, string $email, bool $requestOnly = false)
    {
        $this->token = $token;
        $this->email = $email;
        $this->requestOnly = $requestOnly;
    }

    public function build()
    {
        return $this->subject('Réinitialisation de mot de passe')
                    ->view('emails.reset_password')
                    ->with([
                        'url' => '',
                        'expires' => config('auth.passwords.users.expire', 60),
                        'requestOnly' => $this->requestOnly,
                    ]);
    }
}
