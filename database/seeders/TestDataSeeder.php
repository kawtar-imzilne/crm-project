<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Lead;
use App\Models\Objective;
use App\Models\Payment;
use App\Models\Pipeline;
use App\Models\PipelineLead;
use App\Models\PipelineStage;
use Illuminate\Support\Facades\DB;
use App\Models\Product;
use App\Models\Subscription;
use App\Models\SubscriptionItem;
use App\Models\SubscriptionPlan;
use App\Models\Ticket;
use App\Models\TicketCategory;
use App\Models\TicketMessage;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB as DBFacade;
use Illuminate\Support\Str;

class TestDataSeeder extends Seeder
{
    const STATUS_LEAD = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
    const STATUS_CLIENT = ['active', 'inactive', 'lead'];
    const STATUS_TICKET = ['open', 'in_progress', 'resolved', 'closed'];
    const PRIORITY_TICKET = ['low', 'medium', 'high', 'urgent'];
    const PRIORITY_LEAD = ['low', 'medium', 'high'];
    const INTEREST_LEVEL = ['low', 'medium', 'high'];

    protected $faker;

    public function __construct()
    {
        $this->faker = \Faker\Factory::create('fr_FR');
    }

    public function run()
    {
        $this->command->info('Creating test data...');

        DBFacade::statement('SET FOREIGN_KEY_CHECKS=0');
        foreach (['subscription_items','subscriptions','subscription_plans','pipeline_leads','leads','clients','products','invoices','invoice_items','payments','ticket_messages','tickets','objectives','objective_user','objective_lead'] as $t) {
            DBFacade::table($t)->truncate();
        }
        DBFacade::statement('SET FOREIGN_KEY_CHECKS=1');

        $this->createSubscriptionPlans();
        $this->createProducts();

        $admin = User::where('email', 'kawtarimziln@gmail.com')->first() ?? User::where('role', 'admin')->first();
        $sales = User::where('role', 'sales')->first();
        $support = User::where('role', 'support')->first();

        $this->createLeads($admin, $sales);
        $this->createClients($admin, $sales);
        $this->createSubscriptions($admin);
        $this->createInvoices($admin);
        $this->createPayments();
        $this->createTickets($admin, $sales, $support);
        $this->createObjectives($sales, $admin);

        $this->command->info('Test data created successfully!');
    }

    protected function createSubscriptionPlans()
    {
        $plans = [
            ['name' => 'Starter', 'slug' => 'starter', 'price' => 29.99, 'billing_cycle' => 'monthly', 'features' => json_encode(['users' => 5, 'storage' => '10GB', 'support' => 'email'])],
            ['name' => 'Professional', 'slug' => 'professional', 'price' => 79.99, 'billing_cycle' => 'monthly', 'features' => json_encode(['users' => 25, 'storage' => '50GB', 'support' => 'email+chat'])],
            ['name' => 'Enterprise', 'slug' => 'enterprise', 'price' => 199.99, 'billing_cycle' => 'monthly', 'features' => json_encode(['users' => 100, 'storage' => '200GB', 'support' => 'priority'])],
            ['name' => 'Starter Annual', 'slug' => 'starter-annual', 'price' => 299.99, 'billing_cycle' => 'yearly', 'features' => json_encode(['users' => 5, 'storage' => '10GB', 'support' => 'email'])],
            ['name' => 'Enterprise Annual', 'slug' => 'enterprise-annual', 'price' => 1999.99, 'billing_cycle' => 'yearly', 'features' => json_encode(['users' => 100, 'storage' => '200GB', 'support' => 'priority'])],
        ];
        foreach ($plans as $p) { SubscriptionPlan::create($p); }
        $this->command->info('  Created subscription plans');
    }

    protected function createProducts()
    {
        $products = [
            ['name' => 'CRM Starter', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 29.99, 'status' => 'active'],
            ['name' => 'CRM Professional', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 79.99, 'status' => 'active'],
            ['name' => 'CRM Enterprise', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 199.99, 'status' => 'active'],
            ['name' => 'Support Premium', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 49.99, 'status' => 'active'],
            ['name' => 'Storage Extra 50GB', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 9.99, 'status' => 'active'],
            ['name' => 'API Access', 'type' => 'service', 'billing_type' => 'monthly', 'price' => 19.99, 'status' => 'active'],
            ['name' => 'CRM Enterprise Annual', 'type' => 'service', 'billing_type' => 'annual', 'price' => 1999.99, 'status' => 'active'],
            ['name' => 'Onboarding Setup', 'type' => 'service', 'billing_type' => 'one_time', 'price' => 499.99, 'status' => 'active'],
        ];
        foreach ($products as $p) { Product::create($p); }
        $this->command->info('  Created products');
    }

    protected function createLeads($admin, $sales)
    {
        $categories = Category::pluck('id')->toArray();
        $stages = PipelineStage::pluck('id', 'name')->toArray();

        $leadData = [
            ['name' => 'Tech Innov SARL', 'contact_name' => 'Karim Benali', 'contact_email' => 'karim@techinnov.ma', 'contact_phone' => '+212 6 61 23 45 67', 'city' => 'Casablanca', 'potential_value' => 15000],
            ['name' => 'Digital Zone', 'contact_name' => 'Sara El Amrani', 'contact_email' => 'sara@digitalzone.ma', 'contact_phone' => '+212 6 62 34 56 78', 'city' => 'Rabat', 'potential_value' => 8500],
            ['name' => 'Green Energy Maroc', 'contact_name' => 'Youssef Alaoui', 'contact_email' => 'youssef@greenenergy.ma', 'contact_phone' => '+212 6 63 45 67 89', 'city' => 'Marrakech', 'potential_value' => 25000],
            ['name' => 'MediCare Plus', 'contact_name' => 'Dr. Nadia Berrada', 'contact_email' => 'nadia@medicare.ma', 'contact_phone' => '+212 6 64 56 78 90', 'city' => 'Casablanca', 'potential_value' => 12000],
            ['name' => 'EduSmart Academy', 'contact_name' => 'Amine Tazi', 'contact_email' => 'amine@edusmart.ma', 'contact_phone' => '+212 6 65 67 89 01', 'city' => 'Fès', 'potential_value' => 6000],
            ['name' => 'LogiTrans', 'contact_name' => 'Fatima Zahra', 'contact_email' => 'fatima@logitrans.ma', 'contact_phone' => '+212 6 66 78 90 12', 'city' => 'Tanger', 'potential_value' => 18000],
            ['name' => 'Resto Gourmet', 'contact_name' => 'Hassan Chraibi', 'contact_email' => 'hassan@restogourmet.ma', 'contact_phone' => '+212 6 67 89 01 23', 'city' => 'Agadir', 'potential_value' => 4000],
            ['name' => 'Auto Prestige', 'contact_name' => 'Mehdi Bennani', 'contact_email' => 'mehdi@autoprestige.ma', 'contact_phone' => '+212 6 68 90 12 34', 'city' => 'Casablanca', 'potential_value' => 22000],
            ['name' => 'CloudHost Pro', 'contact_name' => 'Omar Idrissi', 'contact_email' => 'omar@cloudhost.ma', 'contact_phone' => '+212 6 69 01 23 45', 'city' => 'Rabat', 'potential_value' => 9500],
            ['name' => 'Bio Santé', 'contact_name' => 'Imane Rami', 'contact_email' => 'imane@biosante.ma', 'contact_phone' => '+212 6 70 12 34 56', 'city' => 'Marrakech', 'potential_value' => 7500],
            ['name' => 'Web Studio', 'contact_name' => 'Sami Ouazzani', 'contact_email' => 'sami@webstudio.ma', 'contact_phone' => '+212 6 71 23 45 67', 'city' => 'Casablanca', 'potential_value' => 5500],
            ['name' => 'Hôtel Atlas', 'contact_name' => 'Leila Mouline', 'contact_email' => 'leila@hotelatlas.ma', 'contact_phone' => '+212 6 72 34 56 78', 'city' => 'Marrakech', 'potential_value' => 30000],
            ['name' => 'FinTech Solutions', 'contact_name' => 'Driss Kabbaj', 'contact_email' => 'driss@fintech.ma', 'contact_phone' => '+212 6 73 45 67 89', 'city' => 'Casablanca', 'potential_value' => 35000],
            ['name' => 'Artisan Market', 'contact_name' => 'Aicha El Fassi', 'contact_email' => 'aicha@artisanmarket.ma', 'contact_phone' => '+212 6 74 56 78 90', 'city' => 'Fès', 'potential_value' => 3000],
        ];

        $stageNames = ['Nouveau', 'Contacté', 'Négociation', 'Converti', 'Perdu'];
        $stageIds = array_values($stages);

        foreach ($leadData as $i => $data) {
            $stageIdx = $i % count($stageNames);
            $statusMap = ['Nouveau' => 'new', 'Contacté' => 'contacted', 'Négociation' => 'negotiation', 'Converti' => 'converted', 'Perdu' => 'lost'];
            $status = $statusMap[$stageNames[$stageIdx]];
            $assignedTo = ($i % 3 === 0) ? $admin->id : $sales->id;

            $lead = Lead::create([
                'name' => $data['name'],
                'city' => $data['city'],
                'contact_name' => $data['contact_name'],
                'contact_email' => $data['contact_email'],
                'contact_phone' => $data['contact_phone'],
                'phone' => $data['contact_phone'],
                'priority' => self::PRIORITY_LEAD[array_rand(self::PRIORITY_LEAD)],
                'status' => $status,
                'interest_level' => self::INTEREST_LEVEL[array_rand(self::INTEREST_LEVEL)],
                'category_id' => $categories[array_rand($categories)],
                'source_id' => rand(1, 5),
                'assigned_to' => $assignedTo,
                'potential_value' => $data['potential_value'],
                'created_by_id' => $admin->id,
                'updated_by_id' => $admin->id,
                'created_at' => Carbon::now()->subDays(rand(1, 60)),
            ]);

            PipelineLead::create([
                'lead_id' => $lead->id,
                'stage_id' => $stageIds[$stageIdx],
                'moved_at' => Carbon::now(),
            ]);
        }
        $this->command->info('  Created ' . count($leadData) . ' leads');
    }

    protected function createClients($admin, $sales)
    {
        $categories = Category::pluck('id')->toArray();
        $wonLeads = Lead::where('status', 'converted')->get();

        $clientData = [
            ['name' => 'Tech Innov SARL', 'contact_name' => 'Karim Benali', 'contact_email' => 'karim@techinnov.ma', 'contact_phone' => '+212 6 61 23 45 67', 'city' => 'Casablanca', 'status' => 'active'],
            ['name' => 'Green Energy Maroc', 'contact_name' => 'Youssef Alaoui', 'contact_email' => 'youssef@greenenergy.ma', 'contact_phone' => '+212 6 63 45 67 89', 'city' => 'Marrakech', 'status' => 'active'],
            ['name' => 'LogiTrans', 'contact_name' => 'Fatima Zahra', 'contact_email' => 'fatima@logitrans.ma', 'contact_phone' => '+212 6 66 78 90 12', 'city' => 'Tanger', 'status' => 'active'],
            ['name' => 'Auto Prestige', 'contact_name' => 'Mehdi Bennani', 'contact_email' => 'mehdi@autoprestige.ma', 'contact_phone' => '+212 6 68 90 12 34', 'city' => 'Casablanca', 'status' => 'active'],
            ['name' => 'Hôtel Atlas', 'contact_name' => 'Leila Mouline', 'contact_email' => 'leila@hotelatlas.ma', 'contact_phone' => '+212 6 72 34 56 78', 'city' => 'Marrakech', 'status' => 'active'],
            ['name' => 'FinTech Solutions', 'contact_name' => 'Driss Kabbaj', 'contact_email' => 'driss@fintech.ma', 'contact_phone' => '+212 6 73 45 67 89', 'city' => 'Casablanca', 'status' => 'active'],
            ['name' => 'Digital Zone', 'contact_name' => 'Sara El Amrani', 'contact_email' => 'sara@digitalzone.ma', 'contact_phone' => '+212 6 62 34 56 78', 'city' => 'Rabat', 'status' => 'active'],
            ['name' => 'CloudHost Pro', 'contact_name' => 'Omar Idrissi', 'contact_email' => 'omar@cloudhost.ma', 'contact_phone' => '+212 6 69 01 23 45', 'city' => 'Rabat', 'status' => 'inactive'],
        ];

        foreach ($clientData as $i => $data) {
            $lead = $wonLeads->get($i);
            Client::create([
                'lead_id' => $lead ? $lead->id : null,
                'name' => $data['name'],
                'city' => $data['city'],
                'contact_name' => $data['contact_name'],
                'contact_email' => $data['contact_email'],
                'contact_phone' => $data['contact_phone'],
                'category_id' => $categories[array_rand($categories)],
                'status' => $data['status'],
                'notes' => 'Client créé depuis le lead ' . ($lead ? $lead->name : 'direct'),
            ]);
        }
        $this->command->info('  Created ' . count($clientData) . ' clients');
    }

    protected function createSubscriptions($admin)
    {
        $clients = Client::all();
        $products = Product::all();
        $plans = SubscriptionPlan::all();
        $statuses = ['active', 'active', 'active', 'active', 'suspended', 'expired', 'cancelled', 'pending'];

        foreach ($clients as $i => $client) {
            $plan = $plans->random();
            $product = $products->where('billing_type', $plan->billing_cycle === 'yearly' ? 'yearly' : 'monthly')->first() ?? $products->first();
            $startDate = Carbon::now()->subMonths(rand(1, 12));
            $endDate = $plan->billing_cycle === 'yearly' ? (clone $startDate)->addYear() : (clone $startDate)->addMonth();
            $status = $statuses[$i % count($statuses)];

            $sub = Subscription::create([
                'client_id' => $client->id,
                'product_id' => $product->id,
                'plan_id' => $plan->id,
                'subscription_number' => 'SUB-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                'plan_name' => $plan->name,
                'type' => $plan->billing_cycle === 'yearly' ? 'yearly' : 'monthly',
                'billing_cycle' => $plan->billing_cycle,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'renewal_date' => $endDate,
                'next_invoice_date' => $endDate,
                'status' => $status,
                'source' => 'manual',
                'origin' => 'admin',
                'auto_renew' => $status === 'active',
                'currency' => 'EUR',
                'discount' => $i === 0 ? 10 : 0,
                'tax' => 20,
                'total_amount' => $plan->price * 1.2,
                'payment_method' => ['bank_transfer', 'credit_card', 'check'][rand(0, 2)],
                'payment_status' => $status === 'active' ? 'paid' : 'unpaid',
                'created_by' => $admin->id,
            ]);

            SubscriptionItem::create([
                'subscription_id' => $sub->id,
                'product_id' => $product->id,
                'quantity' => rand(1, 3),
                'unit_price' => $plan->price,
                'discount' => $i === 0 ? 10 : 0,
                'tax_rate' => 20,
                'product_snapshot' => json_encode($product->toArray()),
            ]);

            if ($i % 3 === 0) {
                $extra = $products->where('name', 'like', '%Extra%')->first() ?? $products->where('id', '!=', $product->id)->first();
                SubscriptionItem::create([
                    'subscription_id' => $sub->id,
                    'product_id' => $extra->id,
                    'quantity' => 1,
                    'unit_price' => $extra->price,
                    'tax_rate' => 20,
                    'product_snapshot' => json_encode($extra->toArray()),
                ]);
            }
        }
        $this->command->info('  Created ' . count($clients) . ' subscriptions');
    }

    protected function createInvoices($admin)
    {
        $subscriptions = Subscription::all();
        $statuses = ['paid', 'paid', 'paid', 'unpaid', 'overdue', 'cancelled'];

        foreach ($subscriptions as $i => $sub) {
            $invCount = rand(1, 3);
            for ($j = 0; $j < $invCount; $j++) {
                $invDate = Carbon::now()->subMonths($j + 1);
                $status = $statuses[($i + $j) % count($statuses)];
                $amount = $sub->total_amount ?? 100;

                $inv = Invoice::create([
                    'client_id' => $sub->client_id,
                    'subscription_id' => $sub->id,
                    'invoice_number' => 'INV-' . date('Y') . '-' . str_pad($i * 3 + $j + 1, 4, '0', STR_PAD_LEFT),
                    'amount' => $amount,
                    'status' => $status,
                    'issued_date' => $invDate,
                    'due_date' => (clone $invDate)->addDays(30),
                ]);

                InvoiceItem::create([
                    'invoice_id' => $inv->id,
                    'product_id' => $sub->product_id ?? Product::first()->id,
                    'quantity' => 1,
                    'price' => $amount,
                ]);
            }
        }
        $this->command->info('  Created invoices');
    }

    protected function createPayments()
    {
        $invoices = Invoice::where('status', 'paid')->get();
        $methods = ['bank_transfer', 'credit_card', 'check', 'cash'];

        foreach ($invoices as $inv) {
            Payment::create([
                'invoice_id' => $inv->id,
                'payment_number' => 'PAY-' . str_pad($inv->id, 4, '0', STR_PAD_LEFT),
                'amount' => $inv->amount,
                'payment_method' => $methods[array_rand($methods)],
                'payment_date' => $inv->issued_date,
                'status' => 'confirmed',
                'transaction_id' => 'TXN' . Str::random(16),
                'notes' => 'Paiement pour facture ' . $inv->invoice_number,
            ]);
        }
        $this->command->info('  Created ' . count($invoices) . ' payments');
    }

    protected function createTickets($admin, $sales, $support)
    {
        $clients = Client::all();
        $categories = TicketCategory::pluck('id')->toArray();
        $ticketTopics = [
            ['subject' => 'Problème de connexion à l\'application', 'desc' => 'L\'utilisateur ne peut pas se connecter à son compte depuis 2 jours.'],
            ['subject' => 'Demande d\'ajout d\'utilisateur', 'desc' => 'Nous souhaitons ajouter 3 nouveaux utilisateurs à notre abonnement.'],
            ['subject' => 'Erreur de facturation', 'desc' => 'Le montant facturé ne correspond pas à notre abonnement actuel.'],
            ['subject' => 'Bug dans l\'export PDF', 'desc' => 'L\'export PDF des rapports génère un fichier vide.'],
            ['subject' => 'Demande de formation', 'desc' => 'Nous aimerions une session de formation pour notre équipe commerciale.'],
            ['subject' => 'Problème de performance', 'desc' => 'L\'application est très lente depuis la mise à jour de la semaine dernière.'],
            ['subject' => 'Changement de formule', 'desc' => 'Nous souhaitons passer de la formule Starter à Professional.'],
            ['subject' => 'Notification non reçue', 'desc' => 'Les notifications par email ne sont pas envoyées.'],
            ['subject' => 'Problème d\'intégration API', 'desc' => 'L\'API retourne une erreur 500 lors de la synchronisation.'],
            ['subject' => 'Support technique urgent', 'desc' => 'Notre système est bloqué, besoin d\'aide immédiate.'],
        ];

        foreach ($ticketTopics as $i => $topic) {
            $client = $clients[$i % count($clients)];
            $status = self::STATUS_TICKET[array_rand(self::STATUS_TICKET)];
            $priority = self::PRIORITY_TICKET[array_rand(self::PRIORITY_TICKET)];
            $assigned = ($i % 2 === 0) ? $support->id : $sales->id;
            $creator = ($i % 3 === 0) ? $client->contact_name : $admin->name;

            $ticket = Ticket::create([
                'ticket_number' => 'TCK-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                'client_id' => $client->id,
                'category_id' => $categories[array_rand($categories)],
                'subject' => $topic['subject'],
                'description' => $topic['desc'],
                'status' => $status,
                'priority' => $priority,
                'created_by' => ($i % 3 === 0) ? null : $admin->id,
                'created_by_type' => ($i % 3 === 0) ? 'client' : 'user',
                'assigned_agent_id' => $assigned,
                'due_at' => $status !== 'closed' ? Carbon::now()->addDays(rand(1, 7)) : null,
                'created_at' => Carbon::now()->subDays(rand(0, 15)),
                'updated_at' => Carbon::now(),
            ]);

            TicketMessage::create([
                'ticket_id' => $ticket->id,
                'message' => $topic['desc'] . "\n\nCordialement,\n" . $creator,
                'type' => ($i % 3 === 0) ? 'customer_reply' : 'agent_reply',
                'direction' => ($i % 3 === 0) ? 'inbound' : 'outbound',
                'source' => 'ui',
                'is_internal' => false,
                'sender_name' => $creator,
                'sender_email' => $client->contact_email,
                'created_at' => $ticket->created_at,
            ]);

            if ($status !== 'open') {
                TicketMessage::create([
                    'ticket_id' => $ticket->id,
                    'message' => 'Nous avons bien reçu votre demande. Notre équipe va l\'examiner dans les plus brefs délais.',
                    'type' => 'agent_reply',
                    'direction' => ($i % 3 === 0) ? 'outbound' : 'inbound',
                    'source' => 'ui',
                    'is_internal' => false,
                    'sender_name' => $assigned === $support->id ? 'Support Agent' : 'Sales Agent',
                    'sender_email' => $assigned === $support->id ? $support->email : $sales->email,
                    'created_at' => (clone $ticket->created_at)->addHours(rand(1, 12)),
                ]);
            }
        }
        $this->command->info('  Created ' . count($ticketTopics) . ' tickets');
    }

    protected function createObjectives($sales, $admin)
    {
        $objectives = [
            ['title' => 'Objectif Q3 2026 - Ventes', 'type' => 'revenue', 'target_amount' => 50000, 'current_amount' => 32500, 'start_date' => '2026-07-01', 'end_date' => '2026-09-30'],
            ['title' => 'Objectif Q3 2026 - Nouveaux Leads', 'type' => 'leads', 'target_amount' => 100, 'current_amount' => 67, 'start_date' => '2026-07-01', 'end_date' => '2026-09-30'],
            ['title' => 'Objectif Mensuel Août 2026', 'type' => 'revenue', 'target_amount' => 18000, 'current_amount' => 12450, 'start_date' => '2026-08-01', 'end_date' => '2026-08-31'],
            ['title' => 'Conversion Pipeline', 'type' => 'conversion', 'target_amount' => 30, 'current_amount' => 18, 'start_date' => '2026-08-01', 'end_date' => '2026-10-31'],
        ];

        foreach ($objectives as $data) {
            $obj = Objective::create([
                'title' => $data['title'],
                'type' => $data['type'],
                'target_amount' => $data['target_amount'],
                'current_amount' => $data['current_amount'],
                'minimum_expected_percent' => 70,
                'bonus_percent' => 15,
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'status' => 'in_progress',
                'created_by' => $admin->id,
            ]);
            $obj->users()->attach($sales->id);
        }
        $this->command->info('  Created objectives');
    }
}
