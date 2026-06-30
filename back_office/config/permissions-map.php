<?php

return [
    'admin' => [
        // Admin a toutes les permissions — géré par le bypass dans CheckPermission
    ],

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
        'emails.view', 'emails.send',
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
        'emails.view', 'emails.send',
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
