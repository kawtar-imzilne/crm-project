<?php

namespace App\Mail;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TicketSolutionMail extends Mailable
{
    use Queueable, SerializesModels;

    public $ticket;
    public $client;
    public $solution;

    public function __construct(Ticket $ticket, $solution)
    {
        $this->ticket = $ticket;
        $this->client = $ticket->client;
        $this->solution = $solution;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Solution à votre demande #' . $this->ticket->ticket_number,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.ticket-solution',
            with: [
                'clientName' => $this->client->name,
                'ticketNumber' => $this->ticket->ticket_number,
                'subject' => $this->ticket->subject,
                'solution' => $this->solution,
            ]
        );
    }

    public function attachments(): array
    {
        return [];
    }
}