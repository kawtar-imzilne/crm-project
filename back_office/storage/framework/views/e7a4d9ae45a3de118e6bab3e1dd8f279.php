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
                                                    <div style="font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.06em; text-transform:uppercase; margin-top:1px;">Support client</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="text-align:right;">
                                        <span style="display:inline-block; padding:4px 12px; border-radius:3px; font-size:11px; font-weight:500; letter-spacing:0.05em; text-transform:uppercase; background:#D97706; color:#ffffff;">Nouvelle réponse</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 32px;">
                            <p style="margin:0 0 6px; font-size:14px; color:#1e293b; font-weight:500;">Bonjour <strong><?php echo e($clientName); ?></strong>,</p>
                            <p style="margin:0 0 18px; font-size:13px; color:#64748b; line-height:1.6;">
                                L'équipe support a ajouté une réponse à votre ticket <strong><?php echo e($ticket->subject); ?></strong>.
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border:0.5px solid #dde3ee; border-radius:4px; overflow:hidden; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:7px 14px; background:#1B2A6B;">
                                        <span style="font-size:9px; font-weight:500; color:rgba(255,255,255,0.7); letter-spacing:0.12em; text-transform:uppercase;">Détails du ticket</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Référence</td>
                                                <td style="font-size:12px; color:#1B2A6B; font-weight:600; text-align:right;"><?php echo e($ticket->ticket_number); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px; border-bottom:0.5px solid #f1f5f9; background:#f8fafc;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Sujet</td>
                                                <td style="font-size:12px; color:#1e293b; font-weight:500; text-align:right;"><?php echo e($ticket->subject); ?></td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:7px 14px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="font-size:12px; color:#94a3b8;">Statut</td>
                                                <td style="text-align:right;">
                                                    <span style="display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:3px; font-size:11px; font-weight:500; background:#FEF3C7; color:#92400E;">
                                                        <span style="width:5px; height:5px; border-radius:50%; display:inline-block; background:#D97706;"></span>
                                                        En attente de votre réponse
                                                    </span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border-left:3px solid #1B2A6B; background:#f8fafc; border-radius:0 4px 4px 0; margin-bottom:18px;">
                                <tr>
                                    <td style="padding:12px 16px;">
                                        <p style="margin:0 0 6px; font-size:10px; color:#1B2A6B; font-weight:500; text-transform:uppercase; letter-spacing:0.08em;">Réponse de l'agent</p>
                                        <p style="margin:0; font-size:13px; color:#334155; line-height:1.6; font-style:italic; white-space:pre-wrap;"><?php echo e($reply->message); ?></p>
                                        <p style="margin:6px 0 0; font-size:11px; color:#94a3b8;"><?php echo e($ticket->updated_at->format('d/m/Y à H:i')); ?></p>
                                    </td>
                                </tr>
                            </table>

                            <?php if(isset($attachments) && $attachments->isNotEmpty()): ?>
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
                                <tr>
                                    <td style="font-size:11px; font-weight:600; color:#1e293b; padding-bottom:8px;">Pièces jointes (<?php echo e($attachments->count()); ?>)</td>
                                </tr>
                                <?php $__currentLoopData = $attachments; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $attachment): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                <tr>
                                    <td style="padding:6px 12px; background:#f8fafc; border:0.5px solid #dde3ee; border-radius:4px; margin-bottom:4px; font-size:12px; color:#475569;">
                                        📎 <?php echo e($attachment->original_name); ?>

                                        <span style="color:#94a3b8;">(<?php echo e(round($attachment->size / 1024)); ?> KB)</span>
                                    </td>
                                </tr>
                                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                            </table>
                            <?php endif; ?>

                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-top:14px; border-top:0.5px solid #f1f5f9;">
                                        <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;">
                                            📧 Répondez à cet email pour continuer l'échange avec notre équipe.
                                        </p>
                                    </td>
                                </tr>
                            </table>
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
<?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/emails/ticket-agent-reply.blade.php ENDPATH**/ ?>