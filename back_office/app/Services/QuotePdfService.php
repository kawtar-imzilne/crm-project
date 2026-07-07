<?php

namespace App\Services;

use App\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;

class QuotePdfService
{
    public function generatePdf(Quote $quote)
    {
        $quote->load(['client', 'items.product']);

        $bgImage = public_path('quote-bg.png');
        $pdf = Pdf::loadView('pdfs.quote', [
            'quote' => $quote,
            'company' => [
                'name' => config('app.company_name', 'LUXPURE'),
                'address' => config('app.company_address', 'Californie 1356, Casablanca, Maroc'),
                'email' => config('app.company_email', 'luxpure20@gmail.com'),
                'phone' => config('app.company_phone', '0666548974'),
                'website' => config('app.company_website', ''),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => $quote->currency ?? config('app.currency', 'MAD'),
            'bgImagePath' => file_exists($bgImage) ? $bgImage : null,
        ]);

        return $pdf->download('Devis_N' . $quote->id . '.pdf');
    }

    public function generateHtml(Quote $quote): string
    {
        $quote->load(['client', 'items.product']);

        return view('pdfs.quote', [
            'quote' => $quote,
            'company' => [
                'name' => config('app.company_name', 'LUXPURE'),
                'address' => config('app.company_address', 'Californie 1356, Casablanca, Maroc'),
                'email' => config('app.company_email', 'luxpure20@gmail.com'),
                'phone' => config('app.company_phone', '0666548974'),
                'website' => config('app.company_website', ''),
                'logo' => config('app.company_logo', ''),
            ],
            'currency' => $quote->currency ?? config('app.currency', 'MAD'),
        ])->render();
    }
}
