<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nouveau lead assigné</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#334155;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6; width:100%;">
        <tr>
            <td align="center" style="padding: 24px 12px;">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;">Nouveau lead assigné</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong>{{ $lead->assignedTo?->name }}</strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">Un nouveau lead vous a été assigné. Voici les détails :</p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%; border-collapse:separate; border-spacing:0 12px;">
                                <tr>
                                    <td style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; padding:20px;">
                                        <h2 style="margin:0 0 8px; font-size:18px; color:#0f172a;">{{ $lead->name }}</h2>
                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px; color:#475569;">
                                            <tr>
                                                <td style="padding:6px 0; width:120px; font-weight:600; color:#0f172a;">Ville</td>
                                                <td style="padding:6px 0;">{{ $lead->city ?? 'Non renseignée' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Statut</td>
                                                <td style="padding:6px 0;">{{ ucfirst($lead->status) }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Priorité</td>
                                                <td style="padding:6px 0;">{{ ucfirst($lead->priority) }}</td>
                                            </tr>
                                            @if($lead->potential_value)
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Valeur potentielle</td>
                                                <td style="padding:6px 0;">{{ number_format($lead->potential_value, 2) }} €</td>
                                            </tr>
                                            @endif
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Contact</td>
                                                <td style="padding:6px 0;">{{ $lead->contact_name ?? 'Non renseigné' }}</td>
                                            </tr>
                                            @if($lead->contact_email)
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Email contact</td>
                                                <td style="padding:6px 0;">{{ $lead->contact_email }}</td>
                                            </tr>
                                            @endif
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px 32px 24px; background:#f8fafc; color:#64748b; font-size:14px; line-height:1.7; text-align:center;">
                            <p style="margin:0 0 4px;">Merci de votre confiance.</p>
                            <p style="margin:0;">CRM Luxpur — Gestion 360° de vos leads</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
