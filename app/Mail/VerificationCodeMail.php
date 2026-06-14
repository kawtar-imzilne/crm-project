<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class VerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public $code;
    public $email;

    public function __construct(string $code, string $email)
    {
        $this->code = $code;
        $this->email = $email;
    }

    public function build()
    {
        return $this->subject('Code de vérification - Réinitialisation de mot de passe')
                    ->view('emails.verification_code')
                    ->with([
                        'code' => $this->code,
                        'email' => $this->email,
                        'expires' => config('auth.passwords.users.expire', 60),
                    ]);
    }
}
