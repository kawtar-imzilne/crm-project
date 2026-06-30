<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nouveau lead assigné</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:6px; overflow:hidden; border:0.5px solid #dde3ee;">
                    <tr>
                        <td style="padding:22px 32px; background:#1B2A6B;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="text-align:left;">
                                        <table cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="vertical-align:middle; width:36px; height:36px; background:rgba(255,255,255,0.15); border-radius:4px; text-align:center; font-size:18px; color:#ffffff;">🏢</td>
                                                <td style="padding-left:12px;">
                                                    <div style="font-size:13px; font-weight:500; color:#ffffff;">Luxpure CRM</div>
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Espace interne</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; background:rgba(255,255,255,0.15); color:#ffffff;">Nouveau lead</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong>{{ $lead->assignedTo?->name }}</strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">Un nouveau lead vous a été assigné :</p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border:0.5px solid #dde3ee; border-radius:4px; overflow:hidden; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:7px 14px; background:#1B2A6B;">
                                        <span style="font-size:9px; font-weight:500; color:rgba(255,255,255,0.7); letter-spacing:0.12em; text-transform:uppercase;">Détails du lead</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Nom</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:600; text-align:right;">{{ $lead->name }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Ville</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;">{{ $lead->city ?? 'Non renseignée' }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Statut</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;">{{ ucfirst($lead->status) }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Priorité</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;">{{ ucfirst($lead->priority) }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @if($lead->potential_value)
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Valeur potentielle</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:600; text-align:right;">{{ number_format($lead->potential_value, 2) }} MAD</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @endif
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Contact</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;">{{ $lead->contact_name ?? 'Non renseigné' }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @if($lead->contact_email)
                                <tr>
                                    <td style="padding:7px 14px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Email contact</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;">{{ $lead->contact_email }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @endif
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 32px; border-top:0.5px solid #eef1fa; background:#f8fafc; text-align:center;">
                            <p style="margin:0; font-size:11px; color:#94a3b8;">Luxpure CRM</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
