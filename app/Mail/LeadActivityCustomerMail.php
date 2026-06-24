<?php

namespace App\Mail;

use App\Models\LeadActivity;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;

class LeadActivityCustomerMail extends Mailable implements ShouldQueue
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

        $leadName = $activity->lead->contact_name ?? $activity->lead->name ?? '';
        $activityLabel = $this->getActivityLabel($activity);

        return $this
            ->subject("Nouvelle activité — {$activityLabel}")
            ->html(view('emails.lead-activity-customer', [
                'activity' => $activity,
                'activityLabel' => $activityLabel,
                'leadName' => $leadName,
                'greetingName' => $leadName,
                'creatorName' => $activity->assignedTo?->name ?? $activity->user?->name ?? 'Votre conseiller',
                'advisorEmail' => $activity->assignedTo?->email ?? $activity->user?->email ?? null,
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
}
