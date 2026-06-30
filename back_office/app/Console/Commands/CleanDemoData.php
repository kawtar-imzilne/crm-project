<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use App\Models\CalendarEvent;
use App\Models\Client;
use App\Models\Conversation;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Objective;
use App\Models\Payment;
use App\Models\PaymentHistory;
use App\Models\PipelineHistory;
use App\Models\PipelineLead;
use App\Models\Product;
use App\Models\Subscription;
use App\Models\SubscriptionHistory;
use App\Models\SubscriptionItem;
use App\Models\Task;
use App\Models\TaskActivity;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\UserGmailToken;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CleanDemoData extends Command
{
    protected $signature = 'app:clean-demo-data {--force : Skip confirmation prompt}';
    protected $description = 'Supprime toutes les données de démonstration/test tout en conservant les données système essentielles';

    public function handle()
    {
        if (!$this->option('force') && !$this->confirm('ATTENTION: Cette commande va supprimer TOUTES les données utilisateur (leads, clients, factures, abonnements, etc.). Les données système (catégories, sources, rôles, permissions) seront conservées. Continuer ?')) {
            $this->info('Annulé.');
            return;
        }

        $tables = [
            'activity_logs',
            'calendar_events',
            'client_classification',
            'client_products',
            'conversation_user',
            'invoice_items',
            'lead_activities',
            'objective_lead',
            'objective_user',
            'payment_history',
            'pipeline_history',
            'pipeline_leads',
            'subscription_history',
            'subscription_invoices',
            'subscription_items',
            'task_activities',
            'ticket_attachments',
            'ticket_histories',
            'ticket_messages',
            'user_gmail_tokens',
        ];

        $models = [
            Message::class,
            Conversation::class,
            Ticket::class,
            Task::class,
            Invoice::class,
            Payment::class,
            Subscription::class,
            Client::class,
            Lead::class,
            Objective::class,
            Product::class,
            Notification::class,
            LeadActivity::class,
        ];

        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        foreach ($tables as $table) {
            $count = DB::table($table)->count();
            if ($count > 0) {
                DB::table($table)->truncate();
                $this->line("  Truncated: {$table} ({$count} rows)");
            }
        }

        foreach ($models as $model) {
            $count = $model::count();
            if ($count > 0) {
                $model::query()->delete();
                $this->line("  Deleted all: {$model} ({$count} rows)");
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        $this->newLine();
        $this->info('✓ Toutes les données de démonstration ont été supprimées.');
        $this->warn('  Les utilisateurs existants (admin, support, etc.) sont conservés.');
        $this->warn('  Les données système (catégories, sources, rôles, permissions) sont conservées.');
        $this->line('');
        $this->line('  Chaque utilisateur ne verra maintenant que ses propres données.');

        return Command::SUCCESS;
    }
}
