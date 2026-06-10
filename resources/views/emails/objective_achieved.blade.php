<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Objectif atteint</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#334155;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6; width:100%;">
        <tr>
            <td align="center" style="padding: 24px 12px;">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;">Objectif atteint !</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong>{{ $objective->creator?->name }}</strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">Félicitations ! L'un de vos objectifs vient d'être atteint. Voici un récapitulatif :</p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%; border-collapse:separate; border-spacing:0 12px;">
                                <tr>
                                    <td style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; padding:20px;">
                                        <h2 style="margin:0 0 8px; font-size:18px; color:#0f172a;">{{ $objective->title }}</h2>
                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px; color:#475569;">
                                            <tr>
                                                <td style="padding:6px 0; width:120px; font-weight:600; color:#0f172a;">Type</td>
                                                <td style="padding:6px 0;">{{ ucfirst($objective->type) }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Objectif</td>
                                                <td style="padding:6px 0;">{{ number_format($objective->target_amount, 2) }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Atteint</td>
                                                <td style="padding:6px 0;">{{ number_format($objective->current_amount, 2) }}</td>
                                            </tr>
                                            @if($objective->bonus_percent > 0)
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Bonus</td>
                                                <td style="padding:6px 0;">{{ $objective->bonus_percent }} %</td>
                                            </tr>
                                            @endif
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Période</td>
                                                <td style="padding:6px 0;">du {{ $objective->start_date?->format('d/m/Y') }} au {{ $objective->end_date?->format('d/m/Y') }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            @if($objective->description)
                                <div style="margin:24px 0 0; padding:24px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:20px; color:#475569;">
                                    <h3 style="margin:0 0 12px; font-size:16px; color:#0f172a;">Description</h3>
                                    <p style="margin:0; line-height:1.7;">{{ $objective->description }}</p>
                                </div>
                            @endif
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px 32px 24px; background:#f8fafc; color:#64748b; font-size:14px; line-height:1.7; text-align:center;">
                            <p style="margin:0 0 4px;">Continuez sur votre lancée !</p>
                            <p style="margin:0;">CRM Luxpur — Gestion 360° de vos leads</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
