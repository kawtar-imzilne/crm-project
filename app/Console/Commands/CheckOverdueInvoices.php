<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;
use App\Services\NotificationService;

class CheckOverdueInvoices extends Command
{
    protected $signature = 'invoices:check-overdue';
    protected $description = 'Vérifie les factures en retard et envoie une notification';

    public function handle(NotificationService $notifications)
    {
        $today = now()->toDateString();

        $overdueInvoices = Invoice::whereIn('status', [InvoiceStatus::Pending->value, InvoiceStatus::Overdue->value])
            ->where('due_date', '<', $today)
            ->with('client')
            ->get();

        $adminId = User::where('role', 'admin')->first()?->id;
        if (!$adminId) {
            $this->warn('Aucun administrateur trouvé pour les notifications.');
            return;
        }

        foreach ($overdueInvoices as $invoice) {
            $invoice->status = InvoiceStatus::Overdue->value;
            $invoice->save();

            $totalPaid = $invoice->payments()->sum('amount');
            $remaining = max(0, $invoice->total_amount - $totalPaid);

            $notifications->sendUnique(
                $adminId,
                'Facture en retard',
                "La facture #{$invoice->id} de {$invoice->client->name} est en retard. Restant dû : {$remaining} DH.",
                'payment_overdue',
                Invoice::class,
                $invoice->id,
                [
                    'invoice_id' => $invoice->id,
                    'due_date' => $invoice->due_date?->toDateString(),
                    'remaining' => $remaining,
                ]
            );
        }

        $this->info('Notifications de retard envoyées.');
    }
}