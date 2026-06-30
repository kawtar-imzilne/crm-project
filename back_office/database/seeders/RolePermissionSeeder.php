<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // ─── 1. Permissions ─────────────────────────────────────────────
        $permissions = [
            // Dashboard
            ['name' => 'dashboard.view', 'module' => 'dashboard', 'action' => 'view', 'label' => 'Voir le dashboard'],
            ['name' => 'dashboard.view_team', 'module' => 'dashboard', 'action' => 'view_team', 'label' => 'Voir vue équipe'],
            ['name' => 'dashboard.view_pipeline', 'module' => 'dashboard', 'action' => 'view_pipeline', 'label' => 'Voir pipeline commercial'],

            // Leads
            ['name' => 'leads.view', 'module' => 'leads', 'action' => 'view', 'label' => 'Voir les leads'],
            ['name' => 'leads.create', 'module' => 'leads', 'action' => 'create', 'label' => 'Créer un lead'],
            ['name' => 'leads.edit', 'module' => 'leads', 'action' => 'edit', 'label' => 'Modifier un lead'],
            ['name' => 'leads.delete', 'module' => 'leads', 'action' => 'delete', 'label' => 'Supprimer un lead'],
            ['name' => 'leads.export', 'module' => 'leads', 'action' => 'export', 'label' => 'Exporter les leads'],
            ['name' => 'leads.import', 'module' => 'leads', 'action' => 'import', 'label' => 'Importer des leads'],

            // Clients
            ['name' => 'clients.view', 'module' => 'clients', 'action' => 'view', 'label' => 'Voir les clients'],
            ['name' => 'clients.create', 'module' => 'clients', 'action' => 'create', 'label' => 'Créer un client'],
            ['name' => 'clients.edit', 'module' => 'clients', 'action' => 'edit', 'label' => 'Modifier un client'],
            ['name' => 'clients.delete', 'module' => 'clients', 'action' => 'delete', 'label' => 'Supprimer un client'],
            ['name' => 'clients.export', 'module' => 'clients', 'action' => 'export', 'label' => 'Exporter les clients'],
            ['name' => 'clients.import', 'module' => 'clients', 'action' => 'import', 'label' => 'Importer des clients'],

            // Pipeline
            ['name' => 'pipeline.view', 'module' => 'pipeline', 'action' => 'view', 'label' => 'Voir le pipeline'],
            ['name' => 'pipeline.move', 'module' => 'pipeline', 'action' => 'move', 'label' => 'Déplacer un lead'],

            // Objectifs
            ['name' => 'objectives.view', 'module' => 'objectives', 'action' => 'view', 'label' => 'Voir les objectifs'],
            ['name' => 'objectives.create', 'module' => 'objectives', 'action' => 'create', 'label' => 'Créer un objectif'],
            ['name' => 'objectives.edit', 'module' => 'objectives', 'action' => 'edit', 'label' => 'Modifier un objectif'],
            ['name' => 'objectives.delete', 'module' => 'objectives', 'action' => 'delete', 'label' => 'Supprimer un objectif'],

            // Team
            ['name' => 'team.view', 'module' => 'team', 'action' => 'view', 'label' => "Voir l'équipe"],
            ['name' => 'team.view_report', 'module' => 'team', 'action' => 'view_report', 'label' => 'Voir rapport membre'],

            // Subscriptions
            ['name' => 'subscriptions.view', 'module' => 'subscriptions', 'action' => 'view', 'label' => 'Voir les abonnements'],
            ['name' => 'subscriptions.create', 'module' => 'subscriptions', 'action' => 'create', 'label' => 'Créer un abonnement'],
            ['name' => 'subscriptions.edit', 'module' => 'subscriptions', 'action' => 'edit', 'label' => 'Modifier un abonnement'],
            ['name' => 'subscriptions.delete', 'module' => 'subscriptions', 'action' => 'delete', 'label' => 'Supprimer un abonnement'],
            ['name' => 'subscriptions.cancel', 'module' => 'subscriptions', 'action' => 'cancel', 'label' => 'Annuler un abonnement'],
            ['name' => 'subscriptions.generate_invoice', 'module' => 'subscriptions', 'action' => 'generate_invoice', 'label' => 'Générer une facture'],

            // Payments
            ['name' => 'payments.view', 'module' => 'payments', 'action' => 'view', 'label' => 'Voir les paiements'],
            ['name' => 'payments.create', 'module' => 'payments', 'action' => 'create', 'label' => 'Enregistrer un paiement'],
            ['name' => 'payments.delete', 'module' => 'payments', 'action' => 'delete', 'label' => 'Supprimer un paiement'],

            // Invoices
            ['name' => 'invoices.view', 'module' => 'invoices', 'action' => 'view', 'label' => 'Voir les factures'],
            ['name' => 'invoices.create', 'module' => 'invoices', 'action' => 'create', 'label' => 'Créer une facture'],
            ['name' => 'invoices.edit', 'module' => 'invoices', 'action' => 'edit', 'label' => 'Modifier une facture'],
            ['name' => 'invoices.delete', 'module' => 'invoices', 'action' => 'delete', 'label' => 'Supprimer une facture'],
            ['name' => 'invoices.send_email', 'module' => 'invoices', 'action' => 'send_email', 'label' => 'Envoyer par email'],
            ['name' => 'invoices.export_pdf', 'module' => 'invoices', 'action' => 'export_pdf', 'label' => 'Télécharger PDF'],

            // Products
            ['name' => 'products.view', 'module' => 'products', 'action' => 'view', 'label' => 'Voir les produits'],
            ['name' => 'products.create', 'module' => 'products', 'action' => 'create', 'label' => 'Créer un produit'],
            ['name' => 'products.edit', 'module' => 'products', 'action' => 'edit', 'label' => 'Modifier un produit'],
            ['name' => 'products.delete', 'module' => 'products', 'action' => 'delete', 'label' => 'Supprimer un produit'],

            // Tickets
            ['name' => 'tickets.view', 'module' => 'tickets', 'action' => 'view', 'label' => 'Voir les tickets'],
            ['name' => 'tickets.create', 'module' => 'tickets', 'action' => 'create', 'label' => 'Créer un ticket'],
            ['name' => 'tickets.reply', 'module' => 'tickets', 'action' => 'reply', 'label' => 'Répondre à un ticket'],
            ['name' => 'tickets.edit_status', 'module' => 'tickets', 'action' => 'edit_status', 'label' => 'Modifier le statut'],
            ['name' => 'tickets.assign', 'module' => 'tickets', 'action' => 'assign', 'label' => 'Assigner un agent'],
            ['name' => 'tickets.delete', 'module' => 'tickets', 'action' => 'delete', 'label' => 'Supprimer un ticket'],
            ['name' => 'tickets.export_pdf', 'module' => 'tickets', 'action' => 'export_pdf', 'label' => 'Exporter en PDF'],

            // Messaging
            ['name' => 'messaging.view', 'module' => 'messaging', 'action' => 'view', 'label' => 'Voir la messagerie'],
            ['name' => 'messaging.send', 'module' => 'messaging', 'action' => 'send', 'label' => 'Envoyer un message'],
            ['name' => 'messaging.conversation_create', 'module' => 'messaging', 'action' => 'conversation_create', 'label' => 'Créer une conversation'],

            // Notifications
            ['name' => 'notifications.view', 'module' => 'notifications', 'action' => 'view', 'label' => 'Voir les notifications'],
            ['name' => 'notifications.mark_read', 'module' => 'notifications', 'action' => 'mark_read', 'label' => 'Marquer comme lu'],
            ['name' => 'notifications.delete', 'module' => 'notifications', 'action' => 'delete', 'label' => 'Supprimer une notification'],

            // Activities
            ['name' => 'activities.view', 'module' => 'activities', 'action' => 'view', 'label' => 'Voir les activités'],
            ['name' => 'activities.create', 'module' => 'activities', 'action' => 'create', 'label' => 'Créer une activité'],
            ['name' => 'activities.edit_status', 'module' => 'activities', 'action' => 'edit_status', 'label' => 'Modifier le statut'],
            ['name' => 'activities.delete', 'module' => 'activities', 'action' => 'delete', 'label' => 'Supprimer une activité'],

            // Calendar
            ['name' => 'calendar.view', 'module' => 'calendar', 'action' => 'view', 'label' => 'Voir le calendrier'],
            ['name' => 'calendar.create', 'module' => 'calendar', 'action' => 'create', 'label' => 'Créer un événement'],
            ['name' => 'calendar.edit', 'module' => 'calendar', 'action' => 'edit', 'label' => 'Modifier un événement'],
            ['name' => 'calendar.delete', 'module' => 'calendar', 'action' => 'delete', 'label' => 'Supprimer un événement'],

            // Reports
            ['name' => 'reports.view', 'module' => 'reports', 'action' => 'view', 'label' => 'Voir les rapports'],
            ['name' => 'reports.export', 'module' => 'reports', 'action' => 'export', 'label' => 'Exporter les rapports'],

            // Users
            ['name' => 'users.view', 'module' => 'users', 'action' => 'view', 'label' => 'Voir les utilisateurs'],
            ['name' => 'users.create', 'module' => 'users', 'action' => 'create', 'label' => 'Créer un utilisateur'],
            ['name' => 'users.edit', 'module' => 'users', 'action' => 'edit', 'label' => 'Modifier un utilisateur'],
            ['name' => 'users.delete', 'module' => 'users', 'action' => 'delete', 'label' => 'Supprimer un utilisateur'],
            ['name' => 'users.manage_roles', 'module' => 'users', 'action' => 'manage_roles', 'label' => 'Gérer les rôles'],
        ];

        // Insert permissions and collect IDs
        foreach ($permissions as $p) {
            Permission::firstOrCreate(['name' => $p['name']], $p);
        }

        // ─── 2. Rôle → Permissions ──────────────────────────────────
        $rolePermissionMap = [
            'admin' => array_column($permissions, 'name'), // all

            'sales' => [
                'dashboard.view',
                'leads.view', 'leads.create', 'leads.edit', 'leads.delete', 'leads.export', 'leads.import',
                'clients.view', 'clients.create', 'clients.edit', 'clients.export',
                'pipeline.view', 'pipeline.move',
                'objectives.view',
                'team.view', 'team.view_report',
                'subscriptions.view', 'subscriptions.create', 'subscriptions.edit',
                'subscriptions.generate_invoice',
                'payments.view', 'payments.create',
                'invoices.view', 'invoices.create', 'invoices.edit', 'invoices.send_email', 'invoices.export_pdf',
                'products.view',
                'tickets.view', 'tickets.create', 'tickets.reply', 'tickets.edit_status',
                'tickets.assign', 'tickets.delete', 'tickets.export_pdf',
                'messaging.view', 'messaging.send', 'messaging.conversation_create',
                'notifications.view', 'notifications.mark_read', 'notifications.delete',
                'activities.view', 'activities.create', 'activities.edit_status',
                'calendar.view', 'calendar.create', 'calendar.edit', 'calendar.delete',
                'reports.view',
            ],

            'support' => [
                'dashboard.view',
                'clients.view',
                'invoices.view', 'invoices.export_pdf',
                'tickets.view', 'tickets.create', 'tickets.reply', 'tickets.edit_status',
                'tickets.export_pdf',
                'messaging.view', 'messaging.send', 'messaging.conversation_create',
                'notifications.view', 'notifications.mark_read', 'notifications.delete',
                'activities.view', 'activities.create', 'activities.edit_status',
                'calendar.view', 'calendar.create', 'calendar.edit', 'calendar.delete',
            ],

            'viewer' => [
                'dashboard.view',
                'leads.view', 'leads.export',
                'clients.view', 'clients.export',
                'pipeline.view',
                'objectives.view',
                'team.view', 'team.view_report',
                'subscriptions.view',
                'payments.view',
                'invoices.view', 'invoices.export_pdf',
                'products.view',
                'notifications.view', 'notifications.mark_read',
                'activities.view',
                'calendar.view',
            ],
        ];

        foreach ($rolePermissionMap as $roleName => $permNames) {
            $role = Role::where('name', $roleName)->first();
            if ($role) {
                $ids = Permission::whereIn('name', $permNames)->pluck('id');
                $role->permissions()->sync($ids);
            }
        }
    }
}
