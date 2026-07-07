<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>{{ $quote->quote_number }} - {{ $company['name'] }}</title>
    <style>
        @page { margin: 0; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10px;
            color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .bg-page {
            background: url("{{ public_path('quote-bg.png') }}") no-repeat center top;
            background-size: 100% auto;
        }

        /* ==================== HERO ==================== */
        .hero {
            position: relative;
            padding: 36px 44px 80px 44px;
        }
        .hero-left { float: left; width: 50%; }
        .hero-right { float: right; width: 50%; text-align: right; }
        .hero-title {
            color: #ffffff;
            font-size: 32px;
            font-weight: 800;
            letter-spacing: 1px;
        }
        .badge-status {
            display: inline-block;
            margin-top: 12px;
            background: #ffffff;
            color: #18C6C8;
            font-weight: 700;
            font-size: 9px;
            letter-spacing: 2px;
            padding: 6px 18px;
            border-radius: 50px;
        }
        .date-badge {
            display: inline-block;
            margin-top: 14px;
            background: #ffffff;
            border: 1.5px solid #18C6C8;
            color: #2D1B69;
            font-weight: 600;
            font-size: 11px;
            padding: 6px 16px;
            border-radius: 50px;
        }
        .company-logo-text {
            font-size: 20px;
            font-weight: 900;
            color: #2D1B69;
            letter-spacing: -0.5px;
        }
        .company-logo-lt {
            font-size: 26px;
            font-weight: 900;
            color: #18C6C8;
        }
        .company-name-text {
            font-weight: 700;
            font-size: 13px;
            color: #2D1B69;
            margin-top: 20px;
        }
        .company-detail {
            font-size: 11px;
            font-weight: 500;
            color: #2D1B69;
            margin-top: 6px;
            display: block;
        }
        /* ==================== INFO SECTION ==================== */
        .info-section { padding: 24px 44px 0; }
        .info-table { width: 100%; border-collapse: collapse; }
        .info-table td { vertical-align: top; }
        .info-left { width: 55%; padding-right: 20px; }
        .info-right { width: 45%; padding-top: 28px; }

        .section-title {
            font-weight: 700;
            font-size: 11px;
            color: #2D1B69;
            letter-spacing: 1px;
            margin-bottom: 10px;
        }
        .client-card {
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 6px 18px;
        }
        .client-row { padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
        .client-row:last-child { border-bottom: none; }
        .client-row table { width: 100%; border-collapse: collapse; }
        .client-row td { vertical-align: middle; }
        .cr-icon { width: 24px; }
        .cr-icon img { width: 14px; height: 14px; }
        .cr-label { color: #9ca3af; font-weight: 500; font-size: 11px; }
        .cr-value { color: #2D1B69; font-weight: 700; font-size: 12px; }

        /* Devis details (right side) */
        .detail-row { padding: 6px 0; border-bottom: 1px solid #f3f4f6; }
        .detail-row:last-child { border-bottom: none; }
        .detail-row table { width: 100%; border-collapse: collapse; }
        .detail-row td { vertical-align: middle; }
        .dt-icon { width: 24px; }
        .dt-icon img { width: 14px; height: 14px; }
        .dt-label { color: #2D1B69; font-weight: 500; font-size: 11px; }
        .dt-value { text-align: right; color: #2D1B69; font-weight: 700; font-size: 12px; }

        /* ==================== TABLE ==================== */
        .table-section { padding: 20px 44px 0; }
        .table-wrap {
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            overflow: hidden;
        }
        .table-head {
            background: #18C6C8;
            padding: 12px 18px;
        }
        .table-head table { width: 100%; border-collapse: collapse; }
        .table-head td {
            color: #ffffff;
            font-weight: 700;
            font-size: 9px;
            letter-spacing: 0.5px;
        }
        .th-desc { width: 50%; }
        .th-prix { width: 17%; text-align: center; }
        .th-qty { width: 17%; text-align: center; }
        .th-total { width: 16%; text-align: right; }

        .table-row {
            padding: 14px 18px;
            border-bottom: 1px solid #f3f4f6;
        }
        .table-row:last-child { border-bottom: none; }
        .table-row table { width: 100%; border-collapse: collapse; }
        .table-row td { vertical-align: middle; color: #2D1B69; font-size: 11px; }

        .td-desc { width: 50%; }
        .td-prix { width: 17%; text-align: center; }
        .td-qty { width: 17%; text-align: center; }
        .td-total { width: 16%; text-align: right; font-weight: 700; }

        .play-icon { width: 16px; }
        .play-icon img { width: 12px; height: 12px; }
        .item-name { font-weight: 700; }
        .item-desc { font-size: 10px; color: #9ca3af; margin-top: 2px; }

        .empty-row {
            text-align: center;
            padding: 24px;
            color: #9ca3af;
        }

        /* ==================== TOTALS ==================== */
        .totals-section { padding: 20px 44px 30px; text-align: right; }
        .totals-card {
            display: inline-block;
            width: 320px;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            overflow: hidden;
        }
        .totals-row {
            padding: 8px 18px;
            border-bottom: 1px solid #f3f4f6;
        }
        .totals-row:last-child { border-bottom: none; }
        .totals-row table { width: 100%; border-collapse: collapse; }
        .totals-row td { font-size: 12px; }
        .t-label { font-weight: 500; color: #1e293b; }
        .t-value { text-align: right; font-weight: 600; color: #1e293b; }
        .totals-row.discount .t-label,
        .totals-row.discount .t-value { color: #18C6C8; font-weight: 700; }

        .totals-total {
            padding: 12px 18px;
            background: #2D1B69;
        }
        .totals-total table { width: 100%; border-collapse: collapse; }
        .totals-total td { color: #ffffff; }
        .st-label { font-weight: 700; font-size: 13px; }
        .st-value { text-align: right; font-weight: 800; font-size: 15px; }

        .clearfix::after { content: ""; display: table; clear: both; }
        .pdf-footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            padding: 12px 44px 16px;
        }
        .pdf-footer hr {
            border: none;
            border-top: 0.5px solid #d1d5db;
            margin: 0 0 10px;
        }
        .pdf-footer .legal {
            font-size: 10px;
            color: #4B5563;
            white-space: nowrap;
        }
        .footer-inner {
            position: relative;
            padding: 0 44px;
        }
        .stamp {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 100px;
            opacity: 0.95;
        }
    </style>
    @php
    $ico = [
        'cal' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iNCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjxsaW5lIHgxPSIxNiIgeTE9IjIiIHgyPSIxNiIgeTI9IjYiLz48bGluZSB4MT0iOCIgeTE9IjIiIHgyPSI4IiB5Mj0iNiIvPjxsaW5lIHgxPSIzIiB5MT0iMTAiIHgyPSIyMSIgeTI9IjEwIi8+PC9zdmc+',
        'map' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTIxIDEwYzAgNy05IDEzLTkgMTNzLTktNi05LTEzYTkgOSAwIDAgMSAxOCAweiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTAiIHI9IjMiLz48L3N2Zz4=',
        'mail' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgNGgxNmMxLjEgMCAyIC45IDIgMnYxMmMwIDEuMS0uOSAyLTIgMkg0Yy0xLjEgMC0yLS45LTItMlY2YzAtMS4xLjktMiAyLTJ6Ii8+PHBvbHlsaW5lIHBvaW50cz0iMjIsNiAxMiwxMyAyLDYiLz48L3N2Zz4=',
        'tel' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTIyIDE2LjkydjNhMiAyIDAgMCAxLTIuMTggMiAxOS43OSAxOS43OSAwIDAgMS04LjYzLTMuMDcgMTkuNSAxOS41IDAgMCAxLTYtNiAxOS43OSAxOS43OSAwIDAgMS0zLjA3LTguNjdBMiAyIDAgMCAxIDQuMTEgMmgzYTIgMiAwIDAgMSAyIDEuNzIgMTIuODQgMTIuODQgMCAwIDAgLjcgMi44MSAyIDIgMCAwIDEtLjQ1IDIuMTFMOC4wOSA5LjkxYTE2IDE2IDAgMCAwIDYgNmwxLjI3LTEuMjdhMiAyIDAgMCAxIDIuMTEtLjQ1IDEyLjg0IDEyLjg0IDAgMCAwIDIuODEuN0EyIDIgMCAwIDEgMjIgMTYuOTJ6Ii8+PC9zdmc+',
        'user' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz4=',
        'users' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE3IDIxdi0yYTQgNCAwIDAgMC00LTRINWE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSI5IiBjeT0iNyIgcj0iNCIvPjxwYXRoIGQ9Ik0yMyAyMXYtMmE0IDQgMCAwIDAtMy0zLjg3Ii8+PHBhdGggZD0iTTE2IDMuMTNhNCA0IDAgMCAxIDAgNy43NSIvPjwvc3ZnPg==',
        'file' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMkQxQjY5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE0IDJINmEyIDIgMCAwIDAtMiAydjE2YTIgMiAwIDAgMCAyIDJoMTJhMiAyIDAgMCAwIDItMlY4eiIvPjxwb2x5bGluZSBwb2ludHM9IjE0IDIgMTQgOCAyMCA4Ii8+PGxpbmUgeDE9IjE2IiB5MT0iMTMiIHgyPSI4IiB5Mj0iMTMiLz48bGluZSB4MT0iMTYiIHkxPSIxNyIgeDI9IjgiIHkyPSIxNyIvPjwvc3ZnPg==',
        'play' => 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzE4QzZDOCIgc3Ryb2tlPSJub25lIj48cG9seWdvbiBwb2ludHM9IjUgMyAxOSAxMiA1IDIxIDUgMyIvPjwvc3ZnPg==',
    ];
    $is = function($key) use ($ico) { return $ico[$key] ?? ''; };
    @endphp
</head>
<body>
<div class="bg-page">

    {{-- ==================== HERO ==================== --}}
    <div class="hero clearfix">
        <div class="hero-left">
            <div class="hero-title">{{ $quote->quote_number }}</div>
            <div style="margin-top: 12px;">
                <span class="date-badge">
                    <img src="{{ $is('cal') }}" style="width:13px;height:13px;vertical-align:middle;margin-right:4px;">
                    Date : {{ $quote->issue_date?->format('d/m/Y') ?? 'N/A' }}
                </span>
            </div>
        </div>
        <div class="hero-right" style="padding-top: 56px;">
            <div style="margin-bottom: 4px;">
                <img src="{{ public_path('logo.png') }}" alt="Logo" style="height: 50px; width: 160px;">
            </div>
            <div class="company-name-text" style="margin-top: 0;">{{ $company['name'] }}</div>
            @if($company['address'])
            <div class="company-detail">
                <img src="{{ $is('map') }}" style="width:14px;height:14px;vertical-align:middle;margin-right:6px;">
                {{ $company['address'] }}
            </div>
            @endif
            @if($company['email'])
            <div class="company-detail">
                <img src="{{ $is('mail') }}" style="width:14px;height:14px;vertical-align:middle;margin-right:6px;">
                {{ $company['email'] }}
            </div>
            @endif
            @if($company['phone'])
            <div class="company-detail">
                <img src="{{ $is('tel') }}" style="width:14px;height:14px;vertical-align:middle;margin-right:6px;">
                {{ $company['phone'] }}
            </div>
            @endif
        </div>
    </div>

    {{-- ==================== INFO SECTION ==================== --}}
    <div class="info-section">
        <table class="info-table">
            <tr>
                {{-- CLIENT --}}
                <td class="info-left">
                    <div class="section-title">DEVIS DESTIN&Eacute; &Agrave;</div>
                    <div class="client-card">
                        <div class="client-row">
                            <table><tr>
                                <td class="cr-icon"><img src="{{ $is('user') }}" style="width:14px;height:14px;"></td>
                                <td class="cr-label">Nom</td>
                                <td class="cr-value">{{ $quote->client->name ?? 'N/A' }}</td>
                            </tr></table>
                        </div>
                        @if($quote->client->contact_name)
                        <div class="client-row">
                            <table><tr>
                                <td class="cr-icon"><img src="{{ $is('users') }}" style="width:14px;height:14px;"></td>
                                <td class="cr-label">Contact</td>
                                <td class="cr-value">{{ $quote->client->contact_name }}</td>
                            </tr></table>
                        </div>
                        @endif
                        @if($quote->client->contact_email)
                        <div class="client-row">
                            <table><tr>
                                <td class="cr-icon"><img src="{{ $is('mail') }}" style="width:14px;height:14px;"></td>
                                <td class="cr-label">Email</td>
                                <td class="cr-value">{{ $quote->client->contact_email }}</td>
                            </tr></table>
                        </div>
                        @endif
                        @if($quote->client->contact_phone)
                        <div class="client-row">
                            <table><tr>
                                <td class="cr-icon"><img src="{{ $is('tel') }}" style="width:14px;height:14px;"></td>
                                <td class="cr-label">T&eacute;l&eacute;phone</td>
                                <td class="cr-value">{{ $quote->client->contact_phone }}</td>
                            </tr></table>
                        </div>
                        @endif
                    </div>
                </td>

                {{-- DEVIS DETAILS --}}
                <td class="info-right">
                    <div class="detail-row">
                        <table><tr>
                            <td class="dt-icon"><img src="{{ $is('file') }}" style="width:14px;height:14px;"></td>
                            <td class="dt-label">N&deg; Devis</td>
                            <td class="dt-value">{{ $quote->quote_number }}</td>
                        </tr></table>
                    </div>
                    <div class="detail-row">
                        <table><tr>
                            <td class="dt-icon"><img src="{{ $is('cal') }}" style="width:14px;height:14px;"></td>
                            <td class="dt-label">Date d'&eacute;mission</td>
                            <td class="dt-value">{{ $quote->issue_date?->format('d/m/Y') ?? 'N/A' }}</td>
                        </tr></table>
                    </div>
                    <div class="detail-row">
                        <table><tr>
                            <td class="dt-icon"><img src="{{ $is('cal') }}" style="width:14px;height:14px;"></td>
                            <td class="dt-label">Validit&eacute;</td>
                            <td class="dt-value">{{ $quote->validity_date?->format('d/m/Y') ?? 'N/A' }}</td>
                        </tr></table>
                    </div>
                    <div class="detail-row">
                        <table><tr>
                            <td class="dt-icon"><img src="{{ $is('cal') }}" style="width:14px;height:14px;"></td>
                            <td class="dt-label">Date d'&eacute;piration</td>
                            <td class="dt-value">{{ $quote->expiry_date?->format('d/m/Y') ?? 'N/A' }}</td>
                        </tr></table>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- ==================== TABLE ==================== --}}
    <div class="table-section">
        <div class="table-wrap">
            <div class="table-head">
                <table><tr>
                    <td class="th-desc">DESCRIPTION</td>
                    <td class="th-prix">PRIX UNITAIRE</td>
                    <td class="th-qty">QUANTIT&Eacute;</td>
                    <td class="th-total">TOTAL (HT)</td>
                </tr></table>
            </div>
            @forelse($quote->items as $item)
            @php $lineTotalHt = $item->quantity * $item->unit_price; @endphp
            <div class="table-row">
                <table><tr>
                    <td class="td-desc">
                        <table><tr>
                            <td class="play-icon"><img src="{{ $is('play') }}" style="width:12px;height:12px;"></td>
                            <td>
                                <span class="item-name">{{ $item->product->name ?? 'Produit' }}</span>
                                @if($item->description)
                                <br><span class="item-desc">{{ $item->description }}</span>
                                @endif
                            </td>
                        </tr></table>
                    </td>
                    <td class="td-prix">{{ number_format($item->unit_price, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                    <td class="td-qty">{{ $item->quantity }}</td>
                    <td class="td-total">{{ number_format($lineTotalHt, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                </tr></table>
            </div>
            @empty
            <div class="empty-row">Aucun article</div>
            @endforelse
        </div>
    </div>

    {{-- ==================== TOTALS ==================== --}}
    @php
        $subtotal = $quote->items->sum(fn($item) => $item->quantity * $item->unit_price);
        $discountAmt = (float) $quote->discount;
        $taxRate = (float) $quote->tax;
        $afterDiscount = $subtotal - $discountAmt;
        $taxAmount = $taxRate > 0 ? $afterDiscount * ($taxRate / 100) : 0;
        $totalDue = $afterDiscount + $taxAmount;
    @endphp
    <div class="totals-section">
        <div class="totals-card">
            <div class="totals-row">
                <table><tr>
                    <td class="t-label">SOUS-TOTAL</td>
                    <td class="t-value">{{ number_format($subtotal, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                </tr></table>
            </div>
            @if($discountAmt > 0)
            <div class="totals-row discount">
                <table><tr>
                    <td class="t-label">REMISE</td>
                    <td class="t-value">-{{ number_format($discountAmt, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                </tr></table>
            </div>
            @endif
            @if($taxAmount > 0)
            <div class="totals-row">
                <table><tr>
                    <td class="t-label">TVA ({{ number_format($taxRate, 0) }}%)</td>
                    <td class="t-value">{{ number_format($taxAmount, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                </tr></table>
            </div>
            @endif
            <div class="totals-total">
                <table><tr>
                    <td class="st-label">TOTAL TTC</td>
                    <td class="st-value">{{ number_format($totalDue, 0, ',', ' ') }} {{ $currency ?? 'DH' }}</td>
                </tr></table>
            </div>
        </div>
    </div>
</div>

<div class="pdf-footer">
    <hr>
    <div class="footer-inner">
        <img src="{{ public_path('cacher.png') }}" class="stamp">
    </div>
</div>
</body>
</html>
