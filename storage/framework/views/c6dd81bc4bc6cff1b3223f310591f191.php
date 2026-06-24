<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo e($isTeam ? 'Objectif d\'équipe' : 'Nouvel objectif assigné'); ?></title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#334155;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6; width:100%;">
        <tr>
            <td align="center" style="padding: 24px 12px;">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;"><?php echo e($isTeam ? 'Objectif d\'équipe' : 'Nouvel objectif assigné'); ?></h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong><?php echo e($assignedUser->prenom ? trim($assignedUser->prenom . ' ' . $assignedUser->nom) : $assignedUser->name); ?></strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">
                                <?php echo e($isTeam
                                    ? 'Vous avez été ajouté(e) à un objectif d\'équipe. Voici les détails :'
                                    : 'Un nouvel objectif vous a été assigné. Voici les détails :'); ?>

                            </p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%; border-collapse:separate; border-spacing:0 12px;">
                                <tr>
                                    <td style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; padding:20px;">
                                        <h2 style="margin:0 0 8px; font-size:18px; color:#0f172a;"><?php echo e($objective->title); ?></h2>
                                        <?php if($objective->description): ?>
                                        <p style="margin:0 0 12px; font-size:14px; color:#64748b;"><?php echo e($objective->description); ?></p>
                                        <?php endif; ?>
                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px; color:#475569;">
                                            <tr>
                                                <td style="padding:6px 0; width:140px; font-weight:600; color:#0f172a;">Type</td>
                                                <td style="padding:6px 0;"><?php echo e(match($objective->type) { 'revenue' => 'Chiffre d\'affaires', 'leads' => 'Leads convertis', 'meetings' => 'Rendez-vous', 'calls' => 'Appels', default => $objective->type }); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Objectif</td>
                                                <td style="padding:6px 0;"><?php echo e($objective->target_amount); ?> <?php echo e($objective->type === 'revenue' ? 'MAD' : match($objective->type) { 'leads' => 'Leads', 'meetings' => 'Rendez-vous', 'calls' => 'Appels', default => 'unités' }); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Mode</td>
                                                <td style="padding:6px 0;"><?php echo e($isTeam ? 'Équipe' : 'Individuel'); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Date de début</td>
                                                <td style="padding:6px 0;"><?php echo e(\Carbon\Carbon::parse($objective->start_date)->locale('fr')->isoFormat('D MMMM YYYY')); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-weight:600; color:#0f172a;">Date de fin</td>
                                                <td style="padding:6px 0;"><?php echo e(\Carbon\Carbon::parse($objective->end_date)->locale('fr')->isoFormat('D MMMM YYYY')); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/objective_assigned.blade.php ENDPATH**/ ?>