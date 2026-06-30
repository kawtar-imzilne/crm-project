<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réinitialisation de mot de passe</title>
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
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Sécurité</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; background:rgba(255,255,255,0.15); color:#ffffff;">Mot de passe</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour,</p>

                            <?php if(!empty($requestOnly)): ?>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">Votre demande de réinitialisation de mot de passe a bien été prise en compte.</p>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;">Un e-mail a été envoyé à l'administrateur pour traiter votre demande.</p>
                                        <p style="margin:4px 0 0; font-size:12px; color:#94a3b8;">Vous recevrez un nouvel e-mail dès que votre mot de passe aura été réinitialisé par l'administrateur.</p>
                                    </td>
                                </tr>
                            </table>
                            <?php else: ?>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">Nous avons reçu une demande de réinitialisation de mot de passe. Ce lien expire dans <?php echo e($expires); ?> minutes.</p>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding:8px 0 18px;">
                                        <a href="<?php echo e($url); ?>" style="display:inline-block; padding:12px 32px; background:#1B2A6B; color:#ffffff; text-decoration:none; border-radius:6px; font-size:14px; font-weight:600;">Réinitialiser mon mot de passe</a>
                                    </td>
                                </tr>
                            </table>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail.</p>
                                    </td>
                                </tr>
                            </table>
                            <?php endif; ?>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/reset_password.blade.php ENDPATH**/ ?>