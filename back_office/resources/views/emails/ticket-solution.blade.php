<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Solution à votre demande</title>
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
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Support client</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; background:#059669; color:#ffffff;">Solution</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong>{{ $clientName }}</strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">
                                Nous avons le plaisir de vous informer que votre demande a été traitée. Voici la solution apportée :
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4; border:0.5px solid #bbf7d0; border-left:3px solid #059669; border-radius:0 4px 4px 0; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:12px 16px;">
                                        <p style="margin:0 0 4px; font-size:10px; color:#059669; font-weight:500; text-transform:uppercase; letter-spacing:0.08em;">
                                            Ticket #{{ $ticketNumber ?? $ticket->ticket_number }} · {{ $subject ?? $ticket->subject }}
                                        </p>
                                        <p style="margin:0; font-size:13px; color:#166534; line-height:1.6; white-space:pre-wrap;">{{ $solution }}</p>
                                    </td>
                                </tr>
                            </table>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;">
                                            📧 Pour toute question complémentaire, n'hésitez pas à nous contacter.
                                        </p>
                                    </td>
                                </tr>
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
