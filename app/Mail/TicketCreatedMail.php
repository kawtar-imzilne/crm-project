<?php

namespace App\Mail;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Attachment;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TicketCreatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Ticket $ticket)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '[' . $this->ticket->ticket_number . '] Nouveau ticket créé - ' . $this->ticket->subject,
        );
    }

    public function content(): Content
    {
        $frontendUrl = rtrim(env('FRONTEND_URL', config('app.url')), '/');

        return new Content(
            view: 'emails.ticket-created',
            with: [
                'ticket' => $this->ticket,
                'ticketUrl' => $frontendUrl . '/tickets/' . $this->ticket->id,
                'clientName' => $this->ticket->client?->name,
                'agentName' => $this->ticket->assignedAgent?->name ?? 'Équipe support',
                'attachments' => $this->ticket->relationLoaded('attachments') ? $this->ticket->attachments : collect(),
                'appName' => config('app.name'),
                'companyEmail' => config('mail.from.address'),
                'currentYear' => now()->year,
            ]
        );
    }

    public function attachments(): array
    {
        return $this->ticket->attachments->map(fn ($a) =>
            Attachment::fromStorageDisk($a->disk, $a->path)
                ->as($a->original_name)
                ->withMime($a->mime_type)
        )->toArray();
    }
}
