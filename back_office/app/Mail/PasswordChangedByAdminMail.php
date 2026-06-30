<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PasswordChangedByAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public $newPassword;
    public $userName;

    public function __construct(string $newPassword, string $userName)
    {
        $this->newPassword = $newPassword;
        $this->userName = $userName;
    }

    public function build()
    {
        return $this->subject('Votre mot de passe a été réinitialisé')
                    ->view('emails.password_changed_by_admin')
                    ->with([
                        'newPassword' => $this->newPassword,
                        'userName' => $this->userName,
                    ]);
    }
}
