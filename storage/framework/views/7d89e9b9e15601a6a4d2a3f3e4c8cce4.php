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
                        <td style="background:linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;">Information concernant votre dossier</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong><?php echo e($greetingName); ?></strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">Nous vous informons qu'une nouvelle activité a été enregistrée dans le cadre de votre dossier. Voici les détails :</p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%; border-collapse:separate; border-spacing:0 12px;">
                                <tr>
                                    <td style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:16px; padding:24px;">
                                        <h2 style="margin:0 0 8px; font-size:18px; color:#0c4a6e;"><?php echo e($activityLabel); ?></h2>
                                        <p style="margin:0 0 16px; color:#475569; font-size:15px; line-height:1.7;"><?php echo e($activity->subject ?? 'Information'); ?></p>

                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px; color:#475569;">
                                            <?php if($activity->due_date): ?>
                                            <tr>
                                                <td style="padding:8px 0; width:140px; font-weight:600; color:#0c4a6e;">Date & heure</td>
                                                <td style="padding:8px 0;"><?php echo e($activity->due_date->format('d/m/Y à H:i')); ?></td>
                                            </tr>
                                            <?php endif; ?>
                                            <tr>
                                                <td style="padding:8px 0; font-weight:600; color:#0c4a6e;">Votre conseiller</td>
                                                <td style="padding:8px 0;"><?php echo e($creatorName); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <?php if($activity->description): ?>
                                <div style="margin:24px 0 0; padding:20px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; color:#475569;">
                                    <h3 style="margin:0 0 8px; font-size:15px; color:#0c4a6e;">Détails</h3>
                                    <p style="margin:0; line-height:1.7; font-size:14px;"><?php echo e($activity->description); ?></p>
                                </div>
                            <?php endif; ?>

                            <?php if($advisorEmail): ?>
                                <div style="margin:24px 0 0; padding:16px 20px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; color:#166534; font-size:14px;">
                                    Pour toute question, contactez votre conseiller <strong><?php echo e($creatorName); ?></strong> à l'adresse <strong><?php echo e($advisorEmail); ?></strong>.
                                </div>
                            <?php endif; ?>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 32px 32px 24px; background:#f8fafc; color:#64748b; font-size:14px; line-height:1.7; text-align:center;">
                            <p style="margin:0 0 4px;">Merci de votre confiance.</p>
                            <p style="margin:0;">CRM Luxpur — Votre partenaire de confiance</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/lead-activity-customer.blade.php ENDPATH**/ ?>