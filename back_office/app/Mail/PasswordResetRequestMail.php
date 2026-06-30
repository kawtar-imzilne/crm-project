<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PasswordResetRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public $userName;
    public $userEmail;
    public $adminEmail;

    public function __construct(string $userName, string $userEmail, string $adminEmail)
    {
        $this->userName = $userName;
        $this->userEmail = $userEmail;
        $this->adminEmail = $adminEmail;
    }

    public function build()
    {
        return $this->subject('Demande de réinitialisation de mot de passe')
                    ->view('emails.password_reset_request')
                    ->with([
                        'userName' => $this->userName,
                        'userEmail' => $this->userEmail,
                    ]);
    }
}
