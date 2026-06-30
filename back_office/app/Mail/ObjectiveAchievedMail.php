<?php

namespace App\Mail;

use App\Models\Objective;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ObjectiveAchievedMail extends Mailable
{
    use Queueable, SerializesModels;

    public $objective;

    public function __construct(Objective $objective)
    {
        $this->objective = $objective;
    }

    public function build()
    {
        return $this->subject('Objectif atteint : ' . $this->objective->title)
                    ->view('emails.objective_achieved');
    }
}
