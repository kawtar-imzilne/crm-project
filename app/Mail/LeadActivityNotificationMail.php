<?php

namespace App\Mail;

use App\Models\LeadActivity;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;

class LeadActivityNotificationMail extends Mailable implements ShouldQueue
{
    use Queueable;

    public int $activityId;

    public function __construct(LeadActivity $activity)
    {
        $this->activityId = $activity->id;
    }

    public function build()
    {
        $activity = LeadActivity::with(['lead', 'user', 'assignedTo'])->findOrFail($this->activityId);

        $activityLabel = $this->getActivityLabel($activity);
        $leadName = $activity->lead->name ?? $activity->lead->contact_name ?? 'Client';
        $statusLabel = $this->getStatusLabel($activity);
        $priorityLabel = $this->getPriorityLabel($activity);

        return $this
            ->subject("Nouvelle activité CRM — {$activityLabel} pour {$leadName}")
            ->html(view('emails.lead-activity-notification', [
                'activity' => $activity,
                'activityLabel' => $activityLabel,
                'leadName' => $leadName,
                'statusLabel' => $statusLabel,
                'priorityLabel' => $priorityLabel,
                'greetingName' => $activity->assignedTo->name ?? 'Utilisateur',
                'assignedToName' => $activity->assignedTo->name ?? null,
                'assignedToEmail' => $activity->assignedTo->email ?? null,
                'creatorName' => $activity->user?->name ?? null,
            ])->render());
    }

    private function getActivityLabel(LeadActivity $activity): string
    {
        return match ($activity->type) {
            'meeting' => 'Réunion',
            'call' => 'Appel téléphonique',
            'task' => 'Tâche',
            'reminder' => 'Rappel',
            'email' => 'Email',
            default => ucfirst($activity->type),
        };
    }

    private function getStatusLabel(LeadActivity $activity): string
    {
        return match ($activity->status) {
            'pending' => 'En attente',
            'in_progress' => 'En cours',
            'completed' => 'Terminée',
            'cancelled' => 'Annulée',
            default => ucfirst($activity->status ?? 'pending'),
        };
    }

    private function getPriorityLabel(LeadActivity $activity): string
    {
        return match ($activity->priority) {
            'low' => 'Basse',
            'medium' => 'Moyenne',
            'high' => 'Haute',
            default => ucfirst($activity->priority ?? 'moyenne'),
        };
    }
}
