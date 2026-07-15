<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notification d'activité</title>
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
                                                
                                                <td style="padding-left:12px;">
                                                    <div style="font-size:13px; font-weight:500; color:#ffffff;">Luxpure</div>
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Support client</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; ; color:#ffffff;">Information</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong><?php echo e($greetingName); ?></strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">Nous vous informons qu'une nouvelle activité a été enregistrée dans le cadre de votre dossier.</p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border:0.5px solid #dde3ee; border-radius:4px; overflow:hidden; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:7px 14px; background:#1B2A6B;">
                                        <span style="font-size:9px; font-weight:500; color:rgba(255,255,255,0.7); letter-spacing:0.12em; text-transform:uppercase;"><?php echo e($activityLabel); ?></span>
                                    </td>
                                </tr>
                                <?php if($activity->subject): ?>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#1e293b; line-height:1.5;"><?php echo e($activity->subject); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <?php endif; ?>
                                <?php if($activity->due_date): ?>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Date & heure</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($activity->due_date->format('d/m/Y à H:i')); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <?php endif; ?>
                                <tr>
                                    <td style="padding:7px 14px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Votre conseiller</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($creatorName); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <?php if($activity->description): ?>
                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border:0.5px solid #dde3ee; border-radius:4px; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:12px 16px;">
                                        <p style="margin:0 0 4px; font-size:10px; color:#94a3b8; font-weight:500; text-transform:uppercase; letter-spacing:0.08em;">Détails</p>
                                        <p style="margin:0; font-size:13px; color:#475569; line-height:1.6;"><?php echo e($activity->description); ?></p>
                                    </td>
                                </tr>
                            </table>
                            <?php endif; ?>

                            <?php if($advisorEmail): ?>
                            <table width="100%" cellpadding="0" cellspacing="0" style="border-left:3px solid #1B2A6B; background:#EEF1FA; border-radius:0 4px 4px 0; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:10px 14px;">
                                        <p style="margin:0; font-size:12px; color:#1B2A6B;">Pour toute question, contactez <strong><?php echo e($creatorName); ?></strong> : <strong><?php echo e($advisorEmail); ?></strong></p>
                                    </td>
                                </tr>
                            </table>
                            <?php endif; ?>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;"> Répondez à cet email pour toute question.</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 32px; border-top:0.5px solid #eef1fa; background:#f8fafc; text-align:center;">
                            <p style="margin:0; font-size:11px; color:#94a3b8;">Luxpure</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
<?php /**PATH C:\Users\kawta\luxpurcrm\back_office\resources\views/emails/lead-activity-customer.blade.php ENDPATH**/ ?>