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
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Espace interne</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; ; color:#ffffff;">Nouvelle activité</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong><?php echo e($greetingName); ?></strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">Une nouvelle activité a été créée dans le CRM.</p>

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
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Type</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($activityLabel); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Statut</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($statusLabel); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <?php if($activity->due_date): ?>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Date</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($activity->due_date->format('d/m/Y à H:i')); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <?php endif; ?>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Priorité</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($priorityLabel); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Assigné à</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($assignedToName ?? 'Non assigné'); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Créé par</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($creatorName ?? 'Équipe CRM'); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <?php if($activity->description): ?>
                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border:0.5px solid #dde3ee; border-radius:4px; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:12px 16px;">
                                        <p style="margin:0 0 4px; font-size:10px; color:#94a3b8; font-weight:500; text-transform:uppercase; letter-spacing:0.08em;">Description</p>
                                        <p style="margin:0; font-size:13px; color:#475569; line-height:1.6;"><?php echo e($activity->description); ?></p>
                                    </td>
                                </tr>
                            </table>
                            <?php endif; ?>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="display:flex; gap:8px; flex-wrap:wrap; padding-top:4px;">
                                        <span style="display:inline-block; padding:6px 12px; background:#EEF1FA; color:#1B2A6B; border-radius:4px; font-size:12px;">Lead : <strong><?php echo e($leadName); ?></strong></span>
                                        <span style="display:inline-block; padding:6px 12px; background:#EEF1FA; color:#1B2A6B; border-radius:4px; font-size:12px;">Email : <strong><?php echo e($leadEmail ?? ''); ?></strong></span>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\back_office\resources\views/emails/lead-activity-notification.blade.php ENDPATH**/ ?>