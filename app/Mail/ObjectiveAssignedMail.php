<?php

namespace App\Mail;

use App\Models\Objective;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ObjectiveAssignedMail extends Mailable
{
    use Queueable, SerializesModels;

    public Objective $objective;
    public User $assignedUser;
    public bool $isTeam;

    public function __construct(Objective $objective, User $assignedUser, bool $isTeam)
    {
        $this->objective = $objective;
        $this->assignedUser = $assignedUser;
        $this->isTeam = $isTeam;
    }

    public function build(): Mailable
    {
        $subject = $this->isTeam
            ? 'Objectif d\'équipe : ' . $this->objective->title
            : 'Nouvel objectif assigné : ' . $this->objective->title;

        return $this->subject($subject)
                    ->view('emails.objective_assigned');
    }
}
