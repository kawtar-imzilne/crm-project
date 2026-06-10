<?php

namespace App\Mail;

use App\Models\TicketMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Attachment;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TicketAgentReplyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public TicketMessage $reply)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Re: ' . $this->reply->ticket->ticket_number . ' - ' . $this->reply->ticket->subject);
    }

    public function content(): Content
    {
        $frontendUrl = rtrim(env('FRONTEND_URL', config('app.url')), '/');

        return new Content(
            view: 'emails.ticket-agent-reply',
            with: [
                'ticket' => $this->reply->ticket,
                'reply' => $this->reply,
                'clientName' => $this->reply->ticket->client?->name,
                'agentName' => $this->reply->sender_name,
                'ticketUrl' => $frontendUrl . '/tickets/' . $this->reply->ticket->id,
                'attachments' => $this->reply->relationLoaded('attachments') ? $this->reply->attachments : collect(),
                'appName' => config('app.name'),
                'companyEmail' => config('mail.from.address'),
                'currentYear' => now()->year,
            ]
        );
    }

    public function attachments(): array
    {
        return $this->reply->attachments->map(fn ($a) =>
            Attachment::fromStorageDisk($a->disk, $a->path)
                ->as($a->original_name)
                ->withMime($a->mime_type)
        )->toArray();
    }

    public function headers(): Headers
    {
        return new Headers(
            text: [
                'X-Ticket-Number' => $this->reply->ticket->ticket_number,
                'X-Ticket-Message-ID' => 'ticket-message-'.$this->reply->id,
            ],
        );
    }
}
