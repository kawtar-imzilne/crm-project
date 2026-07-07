<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Votre facture</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:6px; overflow:hidden; border:0.5px solid #dde3ee;">
                    <tr>
                        <td style="padding:22px 32px; background:#2D1B69;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="text-align:left;">
                                        <span style="font-size:16px; font-weight:700; color:#ffffff;">LUXPURE</span>
                                    </td>
                                    <td style="text-align:right; vertical-align:middle;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; color:#ffffff;">Nouvelle facture</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong><?php echo e($invoice->client->name ?? ''); ?></strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">
                                Nous vous remercions pour votre confiance.
                            </p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">
                                Suite à l'acceptation de votre devis, nous avons le plaisir de vous adresser ci-joint votre facture.
                            </p>

                            <p style="margin:0 0 8px; font-size:13px; color:#64748b; line-height:1.6;">
                                Nous vous invitons à procéder au règlement avant la date d'échéance indiquée sur la facture.
                            </p>
                            <p style="margin:0 0 8px; font-size:13px; color:#64748b; line-height:1.6;">
                                Si vous avez la moindre question concernant cette facture, notre équipe reste à votre entière disposition.
                            </p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">
                                N'hésitez pas à nous contacter par email ou par téléphone.
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;">
                                            Nous vous remercions de votre confiance et vous prions d'agréer nos salutations distinguées.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 32px; border-top:0.5px solid #eef1fa; background:#f8fafc; text-align:center;">
                            <p style="margin:0; font-size:11px; color:#94a3b8;"><?php echo e($company['name'] ?? 'LUXPURE'); ?> —  <?php echo e($company['email'] ?? 'luxpure20@gmail.com'); ?></p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
<?php /**PATH C:\Users\kawta\luxpurcrm\back_office\resources\views/emails/invoice.blade.php ENDPATH**/ ?>