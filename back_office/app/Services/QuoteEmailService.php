<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Mail;

class QuoteEmailService
{
    public function sendQuote(Quote $quote, string $recipientEmail): bool
    {
        $quote->loadMissing(['client', 'items.product']);

        $quoteNumber = $quote->quote_number ?? '#' . $quote->id;

        try {
            // Generate PDF attachment
            $pdf = Pdf::loadView('pdfs.quote', [
                'quote' => $quote,
                'company' => [
                    'name' => config('app.company_name', 'LUXPURE'),
                    'address' => config('app.company_address', ''),
                    'email' => config('app.company_email', ''),
                    'phone' => config('app.company_phone', ''),
                    'website' => config('app.company_website', 'www.luxpurecrm.com'),
                    'logo' => config('app.company_logo', ''),
                ],
                'currency' => $quote->currency ?? config('app.currency', 'MAD'),
            ]);

            // Build quote URL (frontend link)
            $quoteUrl = config('app.frontend_url', url('/')) . '/quotes/' . $quote->id;

            // Render HTML email body
            $htmlBody = view('emails.quote', [
                'quote' => $quote,
                'company' => [
                    'name' => config('app.company_name', 'LUXPURE'),
                    'email' => config('app.company_email', ''),
                ],
                'quoteUrl' => $quoteUrl,
                'currency' => $quote->currency ?? config('app.currency', 'MAD'),
            ])->render();

            Mail::html($htmlBody, function ($message) use ($recipientEmail, $pdf, $quoteNumber) {
                $message->to($recipientEmail)
                    ->subject($quoteNumber);

                $message->attachData($pdf->output(), $quoteNumber . '.pdf', [
                    'mime' => 'application/pdf',
                ]);
            });

            return true;
        } catch (\Exception $e) {
            report($e);

            return false;
        }
    }
}
