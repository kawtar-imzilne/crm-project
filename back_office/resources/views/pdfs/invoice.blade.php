<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Facture {{ $invoice->invoice_number }}</title>
    <style>
        @page { margin: 28px 32px; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10px;
            color: #0f172a;
            margin: 0;
            padding: 0;
        }
        .page { max-width: 100%; }

        /* Header */
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        .header-left { width: 50%; vertical-align: bottom; }
        .header-right { width: 50%; text-align: right; vertical-align: bottom; }
        .logo-text { font-size: 20px; font-weight: 800; color: #1B2A6B; letter-spacing: -0.3px; }
        .invoice-title { font-size: 26px; font-weight: 800; color: #1B2A6B; letter-spacing: 1.5px; text-transform: uppercase; }
        .header-divider { border: none; border-top: 2.5px solid #1B2A6B; margin: 10px 0 18px; }

        /* Two column info */
        .info-table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
        .info-table td { vertical-align: top; padding: 0; }
        .info-left { width: 50%; }
        .info-right { width: 50%; }
        .company-address { font-size: 10px; color: #475569; line-height: 1.7; }
        .info-row { padding: 2px 0; font-size: 10px; text-align: right; }
        .info-key { color: #94a3b8; width: 120px; display: inline-block; text-align: left; }
        .info-val { color: #0f172a; font-weight: 600; }

        /* Navy bandeau */
        .bandeau { background: #1B2A6B; padding: 6px 14px; }
        .bandeau span { font-size: 9px; font-weight: 700; color: #ffffff; letter-spacing: 0.12em; text-transform: uppercase; }

        /* Client table (2 columns) */
        .client-table { width: 100%; border-collapse: collapse; border: 1px solid #dde3ee; margin-bottom: 18px; }
        .client-table td { padding: 5px 14px; font-size: 10px; }
        .client-table .cl-key { color: #94a3b8; width: 30%; background: #EEF1FA; }
        .client-table .cl-val { color: #0f172a; font-weight: 500; background: #EEF1FA; }
        .client-table tr:last-child td { padding-bottom: 8px; }

        /* Items table */
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; border: 1px solid #dde3ee; }
        .items-table th {
            background: #1B2A6B; padding: 7px 8px; text-align: center;
            font-size: 8px; font-weight: 700; color: #ffffff;
            text-transform: uppercase; letter-spacing: 0.06em;
        }
        .items-table th:first-child { text-align: left; padding-left: 12px; }
        .items-table td {
            padding: 6px 8px; text-align: center; font-size: 10px; color: #334155;
            border-bottom: 1px solid #f1f5f9;
        }
        .items-table td:first-child { text-align: left; padding-left: 12px; font-weight: 600; }
        .items-table td:last-child { font-weight: 700; }
        .items-table tr:nth-child(even) td { background: #F5F7FC; }
        .items-table tr:last-child td { border-bottom: none; }

        /* Totals */
        .totals-block { width: 55%; margin-left: auto; margin-bottom: 18px; }
        .totals-row { padding: 3px 0; text-align: right; font-size: 10px; }
        .totals-label { color: #475569; display: inline-block; width: 100px; }
        .totals-value { color: #0f172a; font-weight: 600; display: inline-block; width: 90px; text-align: right; }
        .total-due-block { background: #1B2A6B; padding: 7px 16px; text-align: right; margin-top: 4px; }
        .total-due-label { color: rgba(255,255,255,0.8); font-size: 10px; font-weight: 600; display: inline-block; width: 100px; }
        .total-due-value { color: #ffffff; font-size: 15px; font-weight: 800; display: inline-block; width: 90px; text-align: right; }

        /* Payments */
        .payment-table { width: 100%; border-collapse: collapse; border: 1px solid #dde3ee; margin-bottom: 18px; }
        .payment-table td { padding: 7px 14px; font-size: 10px; }
        .payment-table .pmt-ref { font-weight: 600; color: #0f172a; width: 22%; background: #F5F7FC; }
        .payment-table .pmt-date { color: #94a3b8; width: 22%; text-align: center; background: #F5F7FC; }
        .payment-table .pmt-status { width: 28%; text-align: center; background: #F5F7FC; }
        .payment-table .pmt-amount { font-weight: 700; color: #0f172a; width: 28%; text-align: right; background: #F5F7FC; }
        .status-paid { color: #059669; font-weight: 600; }
        .status-pending { color: #D97706; font-weight: 600; }

        /* Footer */
        .footer { margin-top: 6px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; }
        .footer-text { font-size: 8px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="page">

        {{-- HEADER --}}
        <table class="header-table">
            <tr>
                <td class="header-left">
                    <div class="logo-text">{{ $company['name'] }}</div>
                </td>
                <td class="header-right">
                    <div class="invoice-title">FACTURE</div>
                    <div style="margin-top:4px;">
                        @php
                            $statusLabels = [
                                'paid' => 'Payée', 'pending' => 'En attente',
                                'overdue' => 'En retard', 'cancelled' => 'Annulée',
                                'draft' => 'Brouillon', 'sent' => 'Envoyée',
                            ];
                            $isPaid = $invoice->status === 'paid';
                        @endphp
                        <span style="display:inline-block; padding:2px 12px; border-radius:10px; font-size:9px; font-weight:700; letter-spacing:0.5px; text-transform:uppercase; {{ $isPaid ? 'background:#d1fae5;color:#059669;' : 'background:#fef3c7;color:#D97706;' }}">
                            {{ $statusLabels[$invoice->status] ?? strtoupper($invoice->status) }}
                        </span>
                    </div>
                </td>
            </tr>
        </table>
        <hr class="header-divider">

        {{-- INFOS : SOCIETE (gauche) | FACTURE (droite) --}}
        <table class="info-table">
            <tr>
                <td class="info-left">
                    <div class="company-address">
                        @if($company['address'])<div>{{ $company['address'] }}</div>@endif
                        @if($company['email'])<div>{{ $company['email'] }}</div>@endif
                        @if($company['phone'])<div>{{ $company['phone'] }}</div>@endif
                    </div>
                </td>
                <td class="info-right">
                    <div class="info-row">
                        <span class="info-key">N&deg; de Facture</span>
                        <span class="info-val">{{ $invoice->invoice_number }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-key">Date d'&eacute;mission</span>
                        <span class="info-val">{{ $invoice->issued_date?->format('d/m/Y') ?? 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-key">Date d'&eacute;ch&eacute;ance</span>
                        <span class="info-val">{{ $invoice->due_date?->format('d/m/Y') ?? 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-key">N&deg; Abonnement</span>
                        <span class="info-val">{{ $invoice->subscription->subscription_number ?? 'N/A' }}</span>
                    </div>
                </td>
            </tr>
        </table>

        {{-- FACTURER A --}}
        <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td class="bandeau"><span>Factur&eacute; &agrave;</span></td></tr>
        </table>
        <table class="client-table">
            <tr>
                <td class="cl-key">Nom</td>
                <td class="cl-val">{{ $invoice->client->name ?? 'N/A' }}</td>
            </tr>
            @if($invoice->client->contact_name)
            <tr>
                <td class="cl-key">Contact</td>
                <td class="cl-val">{{ $invoice->client->contact_name }}</td>
            </tr>
            @endif
            @if($invoice->client->contact_email)
            <tr>
                <td class="cl-key">Email</td>
                <td class="cl-val">{{ $invoice->client->contact_email }}</td>
            </tr>
            @endif
            @if($invoice->client->contact_phone)
            <tr>
                <td class="cl-key">T&eacute;l&eacute;phone</td>
                <td class="cl-val">{{ $invoice->client->contact_phone }}</td>
            </tr>
            @endif
        </table>

        {{-- ARTICLES --}}
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width:28%;text-align:left;padding-left:12px;">Description</th>
                    <th style="width:8%;">Qt&eacute;</th>
                    <th style="width:13%;">HT Unitaire</th>
                    <th style="width:13%;">Total HT</th>
                    <th style="width:9%;">TVA %</th>
                    <th style="width:13%;">TVA</th>
                    <th style="width:16%;">TTC</th>
                </tr>
            </thead>
            <tbody>
                @forelse($invoice->items as $item)
                @php
                    $taxRate = $invoice->subscription->tax ?? 0;
                    $discount = $invoice->subscription->discount ?? 0;
                    $lineTotalHt = $item->quantity * $item->price;
                    $lineDiscount = $discount > 0 ? $lineTotalHt * ($discount / 100) : 0;
                    $lineHtAfterDiscount = $lineTotalHt - $lineDiscount;
                    $lineTax = $taxRate > 0 ? $lineHtAfterDiscount * ($taxRate / 100) : 0;
                    $lineTtc = $lineHtAfterDiscount + $lineTax;
                @endphp
                <tr>
                    <td style="text-align:left;padding-left:12px;">{{ $item->product->name ?? 'Produit' }}</td>
                    <td>{{ $item->quantity }}</td>
                    <td>{{ number_format($item->price, 2) }}</td>
                    <td>{{ number_format($lineTotalHt, 2) }}</td>
                    <td>{{ $taxRate > 0 ? number_format($taxRate, 2) . '%' : '&mdash;' }}</td>
                    <td>{{ $taxRate > 0 ? number_format($lineTax, 2) : '0.00' }}</td>
                    <td>{{ number_format($lineTtc, 2) }}</td>
                </tr>
                @empty
                <tr>
                    <td colspan="7" style="text-align:center;padding:14px;color:#94a3b8;">Aucun article</td>
                </tr>
                @endforelse
            </tbody>
        </table>

        {{-- TOTAUX --}}
        @php
            $subtotal = $invoice->items->sum(fn($item) => $item->quantity * $item->price);
            $discountPct = $invoice->subscription->discount ?? 0;
            $discountAmt = $discountPct > 0 ? $subtotal * ($discountPct / 100) : 0;
            $taxRate = $invoice->subscription->tax ?? 0;
            $afterDiscount = $subtotal - $discountAmt;
            $taxAmount = $taxRate > 0 ? $afterDiscount * ($taxRate / 100) : 0;
            $totalDue = $afterDiscount + $taxAmount;
        @endphp
        <div class="totals-block">
            <div class="totals-row">
                <span class="totals-label">Sous-total</span>
                <span class="totals-value">{{ number_format($subtotal, 2) }} {{ $currency ?? 'MAD' }}</span>
            </div>
            <div class="totals-row">
                <span class="totals-label">TVA ({{ number_format($taxRate, 2) }}%)</span>
                <span class="totals-value">{{ number_format($taxAmount, 2) }} {{ $currency ?? 'MAD' }}</span>
            </div>
            <div class="total-due-block">
                <span class="total-due-label">TOTAL DÛ</span>
                <span class="total-due-value">{{ number_format($totalDue, 2) }} {{ $currency ?? 'MAD' }}</span>
            </div>
        </div>

        {{-- PAIEMENTS --}}
        <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td class="bandeau"><span>Paiements</span></td></tr>
        </table>
        <table class="payment-table">
            @php $payment = $invoice->payments->first(); @endphp
            @if($payment)
            <tr>
                <td class="pmt-ref">{{ $payment->payment_number ?? '&mdash;' }}</td>
                <td class="pmt-date">{{ $payment->payment_date ? $payment->payment_date->format('d/m/Y') : '&mdash;' }}</td>
                <td class="pmt-status">
                    <span class="status-{{ $payment->status === 'paid' ? 'paid' : 'pending' }}">
                        {{ $payment->status === 'paid' ? 'Payée' : 'En attente' }}
                    </span>
                </td>
                <td class="pmt-amount">{{ number_format($payment->amount ?? $totalDue, 2) }} {{ $currency ?? 'MAD' }}</td>
            </tr>
            @else
            <tr>
                <td colspan="4" style="padding:10px 14px;text-align:center;color:#94a3b8;background:#F5F7FC;">
                    Aucun paiement enregistr&eacute;
                </td>
            </tr>
            @endif
        </table>

        {{-- FOOTER --}}
        <div class="footer">
            <div class="footer-text">{{ $company['name'] }} &mdash; Merci pour votre confiance</div>
        </div>

    </div>
</body>
</html>
