<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Facture <?php echo e($invoice->invoice_number); ?></title>
    <style>
        @page { margin: 32px; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11px;
            color: #0f172a;
            background: #f1f5f9;
            margin: 0;
            padding: 24px;
        }
        .page {
            background: #ffffff;
            border-radius: 16px;
            padding: 40px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.1);
            max-width: 100%;
        }
        .header-table { width: 100%; border-collapse: collapse; }
        .header-left { width: 50%; vertical-align: top; }
        .header-right { width: 50%; text-align: right; vertical-align: top; }
        .logo-text { font-size: 22px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px; }
        .company-detail { font-size: 10px; color: #475569; line-height: 1.6; margin-top: 4px; }
        .invoice-title { font-size: 28px; font-weight: 800; color: #4f46e5; letter-spacing: 2px; text-transform: uppercase; }
        .invoice-number { font-size: 15px; font-weight: 700; color: #0f172a; margin-top: 4px; }
        .header-divider { border: none; border-top: 2px solid #e2e8f0; margin: 24px 0; }
        .section-title { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; }
        .card-grid { width: 100%; border-collapse: collapse; }
        .card-grid td { padding: 6px 16px; vertical-align: top; }
        .card-label { font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 2px; }
        .card-value { font-size: 12px; font-weight: 600; color: #0f172a; }
        .items-table { width: 100%; border-collapse: collapse; margin-top: 4px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
        .items-table th {
            background: #f1f5f9;
            padding: 10px 14px;
            text-align: left;
            font-size: 9px;
            font-weight: 700;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            border-bottom: 1px solid #e2e8f0;
        }
        .items-table td {
            padding: 10px 14px;
            border-bottom: 1px solid #f1f5f9;
            font-size: 11px;
            color: #334155;
        }
        .items-table tr:last-child td { border-bottom: none; }
        .items-table tr:nth-child(even) td { background: #fafbfc; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .fw-600 { font-weight: 600; }
        .fw-700 { font-weight: 700; }
        .text-muted { color: #94a3b8; }
        .text-secondary { color: #475569; }
        .totals-table { width: 280px; margin-left: auto; border-collapse: collapse; }
        .totals-table td { padding: 5px 0; font-size: 11px; }
        .totals-table .label { color: #475569; }
        .totals-table .value { text-align: right; font-weight: 600; color: #0f172a; }
        .totals-divider { border-top: 2px solid #e2e8f0; }
        .total-ttc { font-size: 16px; font-weight: 800; color: #4f46e5; }
        .total-ttc .label { color: #475569; font-size: 11px; font-weight: 600; }
        .total-ttc .value { color: #4f46e5; font-size: 18px; }
        .status-badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; }
        .status-paid { background: #d1fae5; color: #065f46; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-overdue { background: #fee2e2; color: #991b1b; }
        .status-cancelled { background: #f3f4f6; color: #4b5563; }
        .status-draft { background: #f3f4f6; color: #4b5563; }
        .status-sent { background: #dbeafe; color: #1e40af; }
        .payment-info { font-size: 11px; color: #475569; }
        .payment-info strong { color: #0f172a; }
        .qr-section { text-align: center; padding: 20px 0; }
        .qr-text { font-size: 9px; color: #94a3b8; margin-top: 6px; }
        .footer { margin-top: 8px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; }
        .footer-text { font-size: 10px; color: #94a3b8; line-height: 1.6; }
        .footer-link { color: #4f46e5; text-decoration: none; }
        .thank-you { font-size: 13px; font-weight: 600; color: #0f172a; margin-bottom: 8px; }
        .divider-light { border: none; border-top: 1px solid #f1f5f9; margin: 16px 0; }
        .inline-dot { color: #cbd5e1; margin: 0 6px; }
        .verification-url { font-size: 8px; color: #94a3b8; word-break: break-all; }
    </style>
</head>
<body>
    <div class="page">

        
        <table class="header-table">
            <tr>
                <td class="header-left">
                    <div class="logo-text">LUXPUR CRM</div>
                    <div class="company-detail">
                        <?php if($company['address']): ?><div><?php echo e($company['address']); ?></div><?php endif; ?>
                        <?php if($company['email']): ?><div><?php echo e($company['email']); ?></div><?php endif; ?>
                        <?php if($company['phone']): ?><div><?php echo e($company['phone']); ?></div><?php endif; ?>
                        <?php if($company['website']): ?><div><?php echo e($company['website']); ?></div><?php endif; ?>
                    </div>
                </td>
                <td class="header-right">
                    <div class="invoice-title">FACTURE</div>
                    <div class="invoice-number"><?php echo e($invoice->invoice_number); ?></div>
                    <div style="margin-top:8px;">
                        <span class="status-badge status-<?php echo e($invoice->status); ?>">
                            <?php
                                $statusLabels = [
                                    'paid' => 'Payée',
                                    'pending' => 'En attente',
                                    'overdue' => 'En retard',
                                    'cancelled' => 'Annulée',
                                    'draft' => 'Brouillon',
                                    'sent' => 'Envoyée',
                                ];
                            ?>
                            <?php echo e($statusLabels[$invoice->status] ?? strtoupper($invoice->status)); ?>

                        </span>
                    </div>
                </td>
            </tr>
        </table>

        <hr class="header-divider">

        
        <div class="section-title">Facturé à</div>
        <div class="card" style="margin-bottom:24px;">
            <div><strong style="font-size:13px;"><?php echo e($invoice->client->name ?? 'N/A'); ?></strong></div>
            <?php if($invoice->client->contact_name): ?>
                <div class="company-detail" style="margin-top:2px;"><?php echo e($invoice->client->contact_name); ?></div>
            <?php endif; ?>
            <?php if($invoice->client->contact_email): ?>
                <div class="company-detail"><?php echo e($invoice->client->contact_email); ?></div>
            <?php endif; ?>
            <?php if($invoice->client->contact_phone): ?>
                <div class="company-detail"><?php echo e($invoice->client->contact_phone); ?></div>
            <?php endif; ?>
            <?php if($invoice->client->city): ?>
                <div class="company-detail"><?php echo e($invoice->client->city); ?></div>
            <?php endif; ?>
        </div>

        
        <div class="section-title">Informations de la facture</div>
        <div class="card" style="margin-bottom:24px;">
            <table class="card-grid">
                <tr>
                    <td>
                        <div class="card-label">N° Facture</div>
                        <div class="card-value"><?php echo e($invoice->invoice_number); ?></div>
                    </td>
                    <td>
                        <div class="card-label">Abonnement</div>
                        <div class="card-value"><?php echo e($invoice->subscription->subscription_number ?? 'N/A'); ?></div>
                    </td>
                    <td>
                        <div class="card-label">Produit / Service</div>
                        <div class="card-value"><?php echo e($invoice->items->first()->product->name ?? ($invoice->subscription->product->name ?? 'N/A')); ?></div>
                    </td>
                </tr>
                <tr>
                    <td>
                        <div class="card-label">Plan</div>
                        <div class="card-value"><?php echo e($invoice->subscription->plan_name ?? 'N/A'); ?></div>
                    </td>
                    <td>
                        <div class="card-label">Cycle de facturation</div>
                        <div class="card-value"><?php echo e(ucfirst($invoice->subscription->billing_cycle ?? 'N/A')); ?></div>
                    </td>
                    <td>
                        <div class="card-label">Date d'émission</div>
                        <div class="card-value"><?php echo e($invoice->issued_date?->format('d/m/Y') ?? 'N/A'); ?></div>
                    </td>
                </tr>
                <tr>
                    <td>
                        <div class="card-label">Date d'échéance</div>
                        <div class="card-value"><?php echo e($invoice->due_date?->format('d/m/Y') ?? 'N/A'); ?></div>
                    </td>
                    <td></td>
                    <td></td>
                </tr>
            </table>
        </div>

        
        <div class="section-title">Détails des articles</div>
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width:28%;">Produit / Service</th>
                    <th style="width:18%;">Plan</th>
                    <th class="text-center" style="width:8%;">Qté</th>
                    <th class="text-right" style="width:14%;">Prix unitaire</th>
                    <th class="text-right" style="width:10%;">Remise</th>
                    <th class="text-right" style="width:10%;">Taxe</th>
                    <th class="text-right" style="width:12%;">Total</th>
                </tr>
            </thead>
            <tbody>
                <?php $__empty_1 = true; $__currentLoopData = $invoice->items; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                <?php
                    $itemDiscount = $invoice->subscription->discount ?? 0;
                    $itemTax = $invoice->subscription->tax ?? 0;
                    $lineTotal = $item->quantity * $item->price;
                    $lineDiscount = $itemDiscount > 0 ? $lineTotal * ($itemDiscount / 100) : 0;
                ?>
                <tr>
                    <td class="fw-600"><?php echo e($item->product->name ?? 'Produit'); ?></td>
                    <td class="text-secondary"><?php echo e($invoice->subscription->plan_name ?? '—'); ?></td>
                    <td class="text-center"><?php echo e($item->quantity); ?></td>
                    <td class="text-right"><?php echo e(number_format($item->price, 2)); ?></td>
                    <td class="text-right"><?php echo e($itemDiscount > 0 ? number_format($lineDiscount, 2) : '—'); ?></td>
                    <td class="text-right"><?php echo e($itemTax > 0 ? number_format($itemTax, 2).'%' : '—'); ?></td>
                    <td class="text-right fw-700"><?php echo e(number_format($lineTotal - $lineDiscount, 2)); ?></td>
                </tr>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                <tr>
                    <td colspan="7" class="text-center text-muted" style="padding:20px;">Aucun article</td>
                </tr>
                <?php endif; ?>
            </tbody>
        </table>

        <hr class="divider-light">

        
        <?php
            $subtotal = $invoice->items->sum(fn($item) => $item->quantity * $item->price);
            $discount = $invoice->subscription->discount ?? 0;
            $discountAmount = $discount > 0 ? $subtotal * ($discount / 100) : 0;
            $taxRate = $invoice->subscription->tax ?? 0;
            $afterDiscount = $subtotal - $discountAmount;
            $taxAmount = $taxRate > 0 ? $afterDiscount * ($taxRate / 100) : 0;
            $totalTtc = $afterDiscount + $taxAmount;
        ?>
        <table class="totals-table">
            <tr>
                <td class="label">Sous-total</td>
                <td class="value"><?php echo e(number_format($subtotal, 2)); ?></td>
            </tr>
            <?php if($discountAmount > 0): ?>
            <tr>
                <td class="label">Remise (<?php echo e(number_format($discount, 2)); ?>%)</td>
                <td class="value">-<?php echo e(number_format($discountAmount, 2)); ?></td>
            </tr>
            <?php endif; ?>
            <?php if($taxRate > 0): ?>
            <tr>
                <td class="label">TVA (<?php echo e(number_format($taxRate, 2)); ?>%)</td>
                <td class="value"><?php echo e(number_format($taxAmount, 2)); ?></td>
            </tr>
            <?php else: ?>
            <tr>
                <td class="label">TVA</td>
                <td class="value">0.00</td>
            </tr>
            <?php endif; ?>
            <tr><td colspan="2" style="padding:2px 0;"><div class="totals-divider"></div></td></tr>
            <tr class="total-ttc">
                <td class="label">Total TTC</td>
                <td class="value"><?php echo e(number_format($totalTtc, 2)); ?> <?php echo e($currency ?? 'EUR'); ?></td>
            </tr>
        </table>

        <hr class="divider-light">

        
        <?php
            $payment = $invoice->payments->first();
            $hasPayment = !is_null($payment);
            $isPaid = $invoice->status === 'paid' && $hasPayment && $payment->status?->value === 'paid';
        ?>
        <div class="section-title">Paiement</div>
        <div class="card" style="margin-bottom:24px;">
            <table style="width:100%;">
                <tr>
                    <td style="width:25%;">
                        <div class="card-label">Statut</div>
                        <div class="card-value" style="margin-top:2px;">
                            <?php if($isPaid): ?>
                                <span style="color:#059669;">✓ Payée</span>
                            <?php else: ?>
                                <span style="color:#d97706;">● En attente</span>
                            <?php endif; ?>
                        </div>
                    </td>
                    <td style="width:25%;">
                        <div class="card-label">Méthode</div>
                        <div class="card-value" style="margin-top:2px;"><?php echo e($hasPayment ? $payment->payment_method : '—'); ?></div>
                    </td>
                    <td style="width:25%;">
                        <div class="card-label">Date de paiement</div>
                        <div class="card-value" style="margin-top:2px;"><?php echo e($hasPayment && $payment->payment_date ? $payment->payment_date->format('d/m/Y') : '—'); ?></div>
                    </td>
                    <td style="width:25%;">
                        <div class="card-label">Référence</div>
                        <div class="card-value" style="margin-top:2px;"><?php echo e($hasPayment ? $payment->payment_number : '—'); ?></div>
                    </td>
                </tr>
            </table>
            <hr class="divider-light" style="margin:12px 0;">
            <?php if($isPaid): ?>
                <div style="font-size:11px; color:#059669; font-weight:600;">✓ Facture réglée</div>
            <?php else: ?>
                <div style="font-size:11px; color:#d97706; font-weight:600;">● Paiement en attente</div>
            <?php endif; ?>
        </div>

        
        <?php
            $verificationUrl = url('/invoices/' . $invoice->id . '/verify');
            $qrData = 'Facture: ' . $invoice->invoice_number
                    . ' | Client: ' . ($invoice->client->name ?? 'N/A')
                    . ' | Montant: ' . number_format($totalTtc, 2) . ' EUR'
                    . ' | Vérifier: ' . $verificationUrl;
        ?>
        <div style="text-align:center; padding:8px 0 16px;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=<?php echo e(urlencode($qrData)); ?>"
                 alt="QR Code"
                 style="width:100px; height:100px; border:1px solid #e2e8f0; border-radius:8px; padding:4px;">
            <div class="qr-text">Scannez ce QR code pour vérifier cette facture.</div>
            <div class="verification-url"><?php echo e($verificationUrl); ?></div>
        </div>

        
        <div class="footer">
            <div class="thank-you">Merci pour votre confiance.</div>
            <div class="footer-text">
                Pour toute question concernant cette facture :<br>
                <a href="mailto:support@luxpurecrm.com" class="footer-link">support@luxpurecrm.com</a>
                <span class="inline-dot">|</span>
                <a href="http://www.luxpurecrm.com" class="footer-link">www.luxpurecrm.com</a>
            </div>
        </div>

    </div>
</body>
</html><?php /**PATH C:\Users\kawta\luxpurcrm\resources\views/pdfs/invoice.blade.php ENDPATH**/ ?>