<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Services\TicketPdfService;
use Illuminate\Support\Facades\Gate;

class TicketPdfController extends Controller
{
    public function __construct(protected TicketPdfService $pdfService)
    {
    }

    public function exportPdf(Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        $pdf = $this->pdfService->generate($ticket);

        return $pdf->download(
            'ticket-' . $ticket->ticket_number . '-' . now()->format('Y-m-d') . '.pdf'
        );
    }
}
