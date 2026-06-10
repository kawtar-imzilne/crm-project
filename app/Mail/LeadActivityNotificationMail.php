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
        return $this->subject($this->getSubject())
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
            'meeting' => "R\u00e9union",
            'call' => "Appel t\u00e9l\u00e9phonique",
            'task' => "T\u00e2che",
            'reminder' => "Rappel",
            'email' => "Email",
            default => ucfirst($this->activity->type),
        };
    }

    private function getSubject(): string
    {
        $leadName = $this->activity->lead->name ?? $this->activity->lead->contact_name ?? 'votre lead';

        return match ($this->activity->type) {
            'meeting' => "Invitation \u00e0 une r\u00e9union avec {$leadName}",
            'call' => "Nouveau rendez-vous t\u00e9l\u00e9phonique avec {$leadName}",
            'task' => "Nouvelle t\u00e2che cr\u00e9\u00e9e pour {$leadName}",
            'reminder' => "Rappel programm\u00e9 pour {$leadName}",
            'email' => "Email ajout\u00e9 pour {$leadName}",
            default => "Nouvelle activit\u00e9 CRM pour {$leadName}",
        };
    }
}
