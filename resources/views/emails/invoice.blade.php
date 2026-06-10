<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Facture {{ $invoice->invoice_number }}</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.06);">
                    <tr>
                        <td style="padding:32px 40px 24px; background:linear-gradient(135deg,#2563eb,#7c3aed); text-align:center;">
                            <div style="font-size:28px; font-weight:800; color:#ffffff; letter-spacing:-0.5px;">{{ $company['name'] }}</div>
                            <div style="margin-top:16px; display:inline-block; background:rgba(255,255,255,0.2); border-radius:20px; padding:6px 16px; font-size:13px; color:#ffffff; font-weight:600;">
                                FACTURE
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px 40px;">
                            <p style="margin:0 0 6px; font-size:15px; color:#64748b;">Bonjour <strong style="color:#0f172a;">{{ $invoice->client->name ?? 'Client' }}</strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; color:#334155; line-height:1.6;">
                                Merci pour votre confiance.<br>
                                Veuillez trouver ci-joint votre facture <strong>{{ $invoice->invoice_number }}</strong> relative à votre abonnement.
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b; width:140px;">Produit / Service</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a; font-weight:600;">
                                                    {{ $invoice->items->first()->product->name ?? ($invoice->subscription->product->name ?? 'N/A') }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b;">Plan</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a;">{{ $invoice->subscription->plan_name ?? 'N/A' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b;">Montant</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a; font-weight:600;">{{ number_format($invoice->total_amount, 2) }} {{ $currency ?? 'EUR' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b;">Échéance</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a;">{{ $invoice->due_date?->format('d/m/Y') ?? 'N/A' }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 24px; font-size:14px; color:#475569; line-height:1.5;">
                                La facture complète est disponible en pièce jointe au format PDF.<br>
                                Vous pouvez également télécharger votre facture en cliquant sur le bouton ci-dessous :
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="{{ $invoiceUrl }}" style="display:inline-block; padding:14px 36px; background:linear-gradient(135deg,#2563eb,#7c3aed); color:#ffffff; text-decoration:none; border-radius:8px; font-size:15px; font-weight:600;">
                                            Télécharger ma facture
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:24px 0 0; font-size:14px; color:#475569; line-height:1.5;">
                                Pour toute question concernant votre abonnement ou votre facturation, vous pouvez répondre directement à cet email ou contacter notre équipe de support.
                            </p>

                            <p style="margin:24px 0 0; font-size:14px; color:#475569;">
                                Nous vous remercions pour votre confiance.
                            </p>

                            <p style="margin:16px 0 0; font-size:14px; color:#0f172a;">
                                Bien cordialement,<br>
                                <strong>{{ $company['name'] }}</strong><br>
                                <span style="font-size:13px; color:#64748b;">Service Facturation</span>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 40px; background:#f8fafc; border-top:1px solid #e2e8f0;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="font-size:12px; color:#94a3b8; text-align:center;">
                                        <p style="margin:0 0 4px;">{{ $company['name'] }} &mdash; {{ $company['email'] ?? '' }}</p>
                                        <p style="margin:0; font-size:11px;">Cet email a été envoyé automatiquement, merci de ne pas y répondre directement.</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
