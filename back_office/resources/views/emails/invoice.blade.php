<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture {{ $invoice->invoice_number }}</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
       {{-- BODY --}}
<tr><td style="padding:24px 28px;">
    <p style="margin:0 0 6px;font-size:14px;color:#1e293b;font-weight:500;">
        Bonjour <strong>{{ $invoice->client->name ?? 'Client' }}</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:13px;color:#64748b;line-height:1.6;">
        Veuillez trouver ci-joint votre facture <strong>{{ $invoice->invoice_number }}</strong>. Merci pour votre confiance.
    </p>

    {{-- NOTE + SIGNATURE --}}
    <p style="margin:0 0 10px;font-size:12px;color:#94a3b8;line-height:1.6;padding-top:14px;border-top:0.5px solid #f1f5f9;">
        Pour toute question concernant cette facture, répondez directement à cet email ou contactez notre équipe support.
    </p>
    <p style="margin:0;font-size:13px;color:#1e293b;">
        Bien cordialement,<br>
        <strong>Luxpure CRM</strong><br>
        <span style="font-size:11px;color:#64748b;">Service Facturation </span>
    </p>
</td></tr>
    </table>
</body>
</html>
