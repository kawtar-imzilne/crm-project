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
                'name' => config('app.name', 'LuxPur CRM'),
                'address' => config('app.company_address', ''),
                'email' => config('app.company_email', ''),
                'phone' => config('app.company_phone', ''),
                'website' => config('app.company_website', 'www.luxpurecrm.com'),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => config('app.currency', 'EUR'),
        ]);

        return $pdf->download($invoice->invoice_number.'.pdf');
    }

    public function generateHtml(Invoice $invoice): string
    {
        $invoice->load(['client', 'items.product', 'payments', 'subscription']);

        return view('pdfs.invoice', [
            'invoice' => $invoice,
            'company' => [
                'name' => config('app.name', 'LuxPur CRM'),
                'address' => config('app.company_address', ''),
                'email' => config('app.company_email', ''),
                'phone' => config('app.company_phone', ''),
                'website' => config('app.company_website', 'www.luxpurecrm.com'),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => config('app.currency', 'EUR'),
        ])->render();
    }
}
