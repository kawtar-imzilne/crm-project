<?php

namespace App\Services;

use App\Models\Invoice;
use Barryvdh\DomPDF\Facade\Pdf;

class InvoicePdfService
{
    public function generatePdf(Invoice $invoice)
    {
        $invoice->load(['client', 'items.product', 'payments', 'subscription']);

        $pdf = Pdf::loadView('pdfs.invoice', [
            'invoice' => $invoice,
            'company' => [
                'name' => config('app.company_name', 'LUXPURE'),
                'address' => config('app.company_address', 'Californie 1356, Casablanca, Maroc'),
                'email' => config('app.company_email', 'luxpure20@gmail.com'),
                'phone' => config('app.company_phone', '0666548974'),
                'website' => config('app.company_website', ''),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => $invoice->currency ?? config('app.currency', 'MAD'),
        ]);

        return $pdf->download($invoice->invoice_number.'.pdf');
    }

    public function generateHtml(Invoice $invoice): string
    {
        $invoice->load(['client', 'items.product', 'payments', 'subscription']);

        return view('pdfs.invoice', [
            'invoice' => $invoice,
            'company' => [
                'name' => config('app.company_name', 'LUXPURE'),
                'address' => config('app.company_address', 'Californie 1356, Casablanca, Maroc'),
                'email' => config('app.company_email', 'luxpure20@gmail.com'),
                'phone' => config('app.company_phone', '0666548974'),
                'website' => config('app.company_website', ''),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => $invoice->currency ?? config('app.currency', 'MAD'),
        ])->render();
    }
}
