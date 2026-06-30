<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rappel d'abonnement</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
        <tr><td style="padding:24px 28px;">
            <p style="margin:0 0 6px;font-size:14px;color:#1e293b;font-weight:500;">
                Bonjour <strong><?php echo e($subscription->client->name ?? 'Client'); ?></strong>,
            </p>
            <p style="margin:0 0 18px;font-size:13px;color:#64748b;line-height:1.6;">
                Nous vous informons que votre abonnement <strong><?php echo e($subscription->plan_name ?? 'Abonnement'); ?></strong>
                arrive à expiration le <strong><?php echo e($subscription->end_date?->format('d/m/Y') ?? 'N/A'); ?></strong>.
            </p>

            <?php if($subscription->auto_renew): ?>
            <p style="margin:0 0 18px;font-size:13px;color:#64748b;line-height:1.6;">
                Le renouvellement automatique est actif. Un montant de <strong><?php echo e(number_format((float)$subscription->total_amount, 2, ',', ' ')); ?> EUR</strong>
                sera prélevé à la prochaine date de facturation.
            </p>
            <?php else: ?>
            <p style="margin:0 0 18px;font-size:13px;color:#64748b;line-height:1.6;">
                Le renouvellement automatique n'est pas activé. Pensez à renouveler votre abonnement avant la date d'expiration.
            </p>
            <?php endif; ?>

            <p style="margin:0 0 10px;font-size:12px;color:#94a3b8;line-height:1.6;padding-top:14px;border-top:0.5px solid #f1f5f9;">
                Pour toute question, répondez directement à cet email ou contactez notre équipe support.
            </p>
            <p style="margin:0;font-size:13px;color:#1e293b;">
                Bien cordialement,<br>
                <strong><?php echo e(config('app.name', 'Luxpure CRM')); ?></strong><br>
                <span style="font-size:11px;color:#64748b;">Service Abonnements</span>
            </p>
        </td></tr>
    </table>
</body>
</html>
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/subscription-reminder.blade.php ENDPATH**/ ?>