<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réponse à votre ticket</title>
</head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.06);">
                    <tr>
                        <td style="padding:32px 40px 24px; background:linear-gradient(135deg,#2563eb,#7c3aed); text-align:center;">
                            <div style="font-size:28px; font-weight:800; color:#ffffff; letter-spacing:-0.5px;"><?php echo e($appName ?? 'Support'); ?></div>
                            <div style="margin-top:16px; display:inline-block; background:rgba(255,255,255,0.2); border-radius:20px; padding:6px 16px; font-size:13px; color:#ffffff; font-weight:600;">
                                NOUVELLE RÉPONSE
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px 40px;">
                            <p style="margin:0 0 6px; font-size:15px; color:#64748b;">Bonjour <strong style="color:#0f172a;"><?php echo e($clientName); ?></strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; color:#334155; line-height:1.6;">
                                Une réponse a été ajoutée à votre ticket <strong><?php echo e($ticket->subject); ?></strong>.
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:20px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b; width:90px;">Ticket</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a; font-weight:600;"><?php echo e($ticket->ticket_number); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b;">Sujet</td>
                                                <td style="padding:6px 0; font-size:14px; color:#0f172a;"><?php echo e($ticket->subject); ?></td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0; font-size:13px; color:#64748b;">Statut</td>
                                                <td style="padding:6px 0;">
                                                    <span style="display:inline-block; background:#fef3c7; color:#b45309; font-size:12px; font-weight:600; padding:3px 12px; border-radius:20px;">En attente de votre réponse</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <div style="border-left:3px solid #2563eb; padding:16px 20px; background:#f8fafc; border-radius:0 10px 10px 0; margin-bottom:24px; line-height:1.7; font-size:14px; color:#1e293b; white-space:pre-wrap;">
                                <?php echo e($reply->message); ?>

                            </div>

                            <p style="margin:0 0 16px; font-size:13px; color:#64748b;">Réponse envoyée par <strong style="color:#0f172a;"><?php echo e($agentName); ?></strong></p>

                            <?php if(isset($attachments) && $attachments->isNotEmpty()): ?>
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                                <tr>
                                    <td style="font-size:13px; font-weight:600; color:#0f172a; padding-bottom:8px;">Pièces jointes (<?php echo e($attachments->count()); ?>)</td>
                                </tr>
                                <?php $__currentLoopData = $attachments; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $attachment): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                <tr>
                                    <td style="padding:8px 12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; margin-bottom:4px; font-size:13px; color:#475569;">
                                        📎 <?php echo e($attachment->original_name); ?>

                                        <span style="color:#94a3b8; font-size:12px;">(<?php echo e(round($attachment->size / 1024)); ?> KB)</span>
                                    </td>
                                </tr>
                                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                            </table>
                            <?php endif; ?>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="<?php echo e($ticketUrl); ?>" style="display:inline-block; padding:12px 32px; background:linear-gradient(135deg,#2563eb,#7c3aed); color:#ffffff; text-decoration:none; border-radius:8px; font-size:14px; font-weight:600;">Voir mon ticket</a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin-top:20px; font-size:13px; color:#94a3b8; text-align:center; line-height:1.5;">
                                Répondez simplement à cet email pour continuer l'échange.<br>
                                Votre réponse sera automatiquement ajoutée au ticket.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 40px; background:#f8fafc; border-top:1px solid #e2e8f0;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="font-size:12px; color:#94a3b8; text-align:center;">
                                        <p style="margin:0 0 4px;"><?php echo e($appName ?? 'Support'); ?> &mdash; <?php echo e($companyEmail); ?></p>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/ticket-agent-reply.blade.php ENDPATH**/ ?>