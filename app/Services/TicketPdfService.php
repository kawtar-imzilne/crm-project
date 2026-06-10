<?php

namespace App\Services;

use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

class TicketPdfService
{
    public function generate(Ticket $ticket): \Barryvdh\DomPDF\PDF
    {
        $ticket->load([
            'client',
            'creator',
            'assignedAgent',
            'resolver',
            'categoryModel',
            'messages' => fn ($q) => $q->orderBy('created_at', 'asc'),
            'messages.sender',
            'messages.attachments',
            'attachments',
            'histories' => fn ($q) => $q->orderBy('created_at', 'desc'),
            'histories.actor',
        ]);

        $attachments = $ticket->attachments->merge(
            $ticket->messages->flatMap->attachments
        )->unique('id');

        $attachmentUrls = $attachments->mapWithKeys(function ($a) {
            $url = null;
            if ($a->disk === 'public' && Storage::disk('public')->exists($a->path)) {
                $url = url('storage/' . $a->path);
            }
            return [$a->id => $url];
        });

        $pdf = Pdf::loadView('pdf.ticket', [
            'ticket' => $ticket,
            'attachments' => $attachments,
            'attachmentUrls' => $attachmentUrls,
        ]);

        return $pdf;
    }
}
