<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Invoice;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Mail;

class InvoiceEmailService
{
    public function __construct(
        protected InvoicePdfService $pdfService,
    ) {}

    public function sendInvoice(Invoice $invoice, string $recipientEmail): bool
    {
        $invoice->loadMissing([
            'client',
            'items.product',
            'payments',
            'subscription.product',
        ]);

        $invoiceNumber = $invoice->invoice_number ?? '#'.$invoice->id;

        try {
            // Generate PDF attachment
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
                'currency' => $invoice->currency ?? config('app.currency', 'MAD'),
            ]);

            // Build invoice URL (frontend link)
            $invoiceUrl = config('app.frontend_url', url('/')).'/invoices/'.$invoice->id;

            // Render HTML email body
            $htmlBody = view('emails.invoice', [
                'invoice' => $invoice,
                'company' => [
                    'name' => config('app.name', 'LuxPur CRM'),
                    'email' => config('app.company_email', ''),
                ],
                'invoiceUrl' => $invoiceUrl,
                'currency' => $invoice->currency ?? config('app.currency', 'MAD'),
            ])->render();

            Mail::html($htmlBody, function ($message) use ($recipientEmail, $pdf, $invoiceNumber) {
                $message->to($recipientEmail)
                    ->subject('Envoi de votre facture – Facture '.$invoiceNumber);

                $message->attachData($pdf->output(), $invoiceNumber.'.pdf', [
                    'mime' => 'application/pdf',
                ]);
            });

            // Store email activity log
            ActivityLog::create([
                'subject_type' => get_class($invoice),
                'subject_id' => $invoice->id,
                'causer_type' => auth()->check() ? get_class(auth()->user()) : null,
                'causer_id' => auth()->id(),
                'event' => 'email_sent',
                'properties' => [
                    'recipient' => $recipientEmail,
                    'description' => 'Facture '.$invoiceNumber.' envoyée à '.$recipientEmail,
                    'sent_at' => now()->toDateTimeString(),
                ],
            ]);

            return true;
        } catch (\Exception $e) {
            report($e);

            return false;
        }
    }
}
