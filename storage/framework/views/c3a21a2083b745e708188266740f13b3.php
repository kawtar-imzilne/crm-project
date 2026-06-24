<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notification d'activité</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#334155;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6; width:100%;">
        <tr>
            <td align="center" style="padding: 24px 12px;">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur — Espace interne</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;">Nouvelle activité planifiée</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong><?php echo e($greetingName); ?></strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">Une nouvelle activité a été créée dans le CRM. Voici le résumé complet :</p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%; border-collapse:separate; border-spacing:0 12px;">
                                <tr>
                                    <td style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; padding:20px;">
                                        <h2 style="margin:0 0 8px; font-size:18px; color:#0f172a;"><?php echo e($activityLabel); ?></h2>
                                        <p style="margin:0 0 12px; color:#475569; line-height:1.7;"><?php echo e($activity->subject ?? 'Aucun sujet renseigné'); ?></p>
                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px; color:#475569;">
                                            <tr>
                                                <td style="padding:6px 0; width:150px; font-weight:600; color:#0f172a;">Type</td>
                                                <td style="padding:6px 0;"><?php echo e($activityLabel); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Statut</td>
                                                <td style="padding:6px 0;"><?php echo e($statusLabel); ?></td>
                                            </tr>
                                            <?php if($activity->due_date): ?>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Date</td>
                                                <td style="padding:6px 0;"><?php echo e($activity->due_date->format('d/m/Y à H:i')); ?></td>
                                            </tr>
                                            <?php endif; ?>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Priorité</td>
                                                <td style="padding:6px 0;"><?php echo e($priorityLabel); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Assigné à</td>
                                                <td style="padding:6px 0;"><?php echo e($assignedToName ?? 'Non assigné'); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Créé par</td>
                                                <td style="padding:6px 0;"><?php echo e($creatorName ?? 'Équipe CRM'); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <?php if($activity->description): ?>
                                <div style="margin:24px 0 0; padding:24px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:20px; color:#475569;">
                                    <h3 style="margin:0 0 12px; font-size:16px; color:#0f172a;">Description</h3>
                                    <p style="margin:0; line-height:1.7;"><?php echo e($activity->description); ?></p>
                                </div>
                            <?php endif; ?>

                            <div style="margin:28px 0 0; display:flex; gap:12px; flex-wrap:wrap;">
                                <span style="display:inline-flex; align-items:center; gap:8px; padding:10px 14px; background:#eef2ff; color:#4338ca; border-radius:999px; font-size:13px;">Lead : <strong><?php echo e($leadName); ?></strong></span>
                                <span style="display:inline-flex; align-items:center; gap:8px; padding:10px 14px; background:#ecfdf5; color:#166534; border-radius:999px; font-size:13px;">Email : <strong><?php echo e($activity->lead->contact_email); ?></strong></span>
                            </div>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/lead-activity-notification.blade.php ENDPATH**/ ?>