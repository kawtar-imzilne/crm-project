<?php

namespace App\Mail;

use App\Models\Subscription;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class SubscriptionReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public $subscription;

    public function __construct(Subscription $subscription)
    {
        $this->subscription = $subscription;
    }

    public function build()
    {
        $clientName = $this->subscription->client?->name ?? 'Client';
        $planName = $this->subscription->plan_name ?? 'Abonnement';
        $endDate = $this->subscription->end_date?->format('d/m/Y') ?? 'N/A';

        return $this->subject('Rappel : Votre abonnement ' . $planName . ' arrive à expiration')
                    ->view('emails.subscription-reminder');
    }
}
