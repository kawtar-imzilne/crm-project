<?php

namespace App\Mail;

use App\Models\LeadActivity;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;

class LeadActivityNotificationMail extends Mailable implements ShouldQueue{
    use Queueable, SerializesModels;

    public $activity;

    public function __construct(LeadActivity $activity)
    {
        $this->activity = $activity;
    }

    public function build()
    {
        return $this->subject($this->buildSubject())
            ->view('emails.lead-activity-notification')
            ->with([
                'activity' => $this->activity,
                'activityLabel' => $this->getActivityLabel(),
                'leadName' => $this->activity->lead->name ?? $this->activity->lead->contact_name ?? 'client',
                'greetingName' => $this->activity->lead->contact_name ?? $this->activity->lead->name ?? 'client',
                'assignedToName' => $this->activity->assignedTo?->name ?? null,
                'creatorName' => $this->activity->user?->name ?? null,
            ]);
    }

    private function getActivityLabel(): string
    {
        return match ($this->activity->type) {
            'meeting' => 'R�union',
            'call' => 'Appel t�l�phonique',
            'task' => 'T�che',
            'reminder' => 'Rappel',
            'email' => 'Email',
            default => ucfirst($this->activity->type),
        };
    }

    private function buildSubject(): string
    {
        $leadName = $this->activity->lead->name ?? $this->activity->lead->contact_name ?? 'votre lead';

        return match ($this->activity->type) {
            'meeting' => "Invitation � une r�union avec {$leadName}",
            'call' => "Nouveau rendez-vous t�l�phonique avec {$leadName}",
            'task' => "Nouvelle t�che cr��e pour {$leadName}",
            'reminder' => "Rappel programm� pour {$leadName}",
            'email' => "Email ajout� pour {$leadName}",
            default => "Nouvelle activit� CRM pour {$leadName}",
        };
    }
}
