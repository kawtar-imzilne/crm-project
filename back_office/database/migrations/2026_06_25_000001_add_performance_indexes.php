<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Leads — most frequently filtered columns
        Schema::table('leads', function (Blueprint $table) {
            $table->index('status');
            $table->index('assigned_to');
            $table->index('priority');
            $table->index('created_by_id');
            $table->index(['assigned_to', 'status']);
            $table->index(['status', 'priority']);
        });

        // Invoices — heavy aggregation queries
        Schema::table('invoices', function (Blueprint $table) {
            $table->index('status');
            $table->index('issued_date');
            $table->index('due_date');
            $table->index(['client_id', 'status']);
            $table->index(['status', 'due_date']);
        });

        // Payments — joins and status filters
        Schema::table('payments', function (Blueprint $table) {
            $table->index('status');
            $table->index('payment_date');
            $table->index(['invoice_id', 'status']);
            $table->index(['status', 'payment_date']);
        });

        // Subscriptions — status scopes and renewal queries
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->index('status');
            $table->index('next_invoice_date');
            $table->index('end_date');
            $table->index(['status', 'next_invoice_date']);
            $table->index(['client_id', 'status']);
            $table->index(['status', 'end_date']);
        });

        // Clients
        Schema::table('clients', function (Blueprint $table) {
            $table->index('status');
            $table->index('contact_email');
            $table->index(['category_id', 'status']);
        });

        // Objectives
        Schema::table('objectives', function (Blueprint $table) {
            $table->index('status');
            $table->index('type');
            $table->index('end_date');
            $table->index(['created_by', 'status']);
            $table->index(['status', 'type']);
        });

        // Tasks
        Schema::table('tasks', function (Blueprint $table) {
            $table->index('status');
            $table->index('due_date');
            $table->index(['assigned_to', 'status']);
            $table->index(['assigned_to', 'due_date']);
        });

        // Ticket messages — ordering in ticket view
        Schema::table('ticket_messages', function (Blueprint $table) {
            $table->index(['ticket_id', 'created_at']);
        });

        // Pipeline leads — board view queries
        Schema::table('pipeline_leads', function (Blueprint $table) {
            $table->index(['stage_id', 'moved_at']);
        });

        // Products
        Schema::table('products', function (Blueprint $table) {
            $table->index('status');
            $table->index('type');
        });

        // Activity logs — huge table, needs good indexes
        Schema::table('activity_logs', function (Blueprint $table) {
            $table->index(['subject_type', 'subject_id', 'event']);
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['assigned_to']);
            $table->dropIndex(['priority']);
            $table->dropIndex(['created_by_id']);
            $table->dropIndex(['assigned_to', 'status']);
            $table->dropIndex(['status', 'priority']);
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['issued_date']);
            $table->dropIndex(['due_date']);
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status', 'due_date']);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['payment_date']);
            $table->dropIndex(['invoice_id', 'status']);
            $table->dropIndex(['status', 'payment_date']);
        });

        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['next_invoice_date']);
            $table->dropIndex(['end_date']);
            $table->dropIndex(['status', 'next_invoice_date']);
            $table->dropIndex(['client_id', 'status']);
            $table->dropIndex(['status', 'end_date']);
        });

        Schema::table('clients', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['contact_email']);
            $table->dropIndex(['category_id', 'status']);
        });

        Schema::table('objectives', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['type']);
            $table->dropIndex(['end_date']);
            $table->dropIndex(['created_by', 'status']);
            $table->dropIndex(['status', 'type']);
        });

        Schema::table('tasks', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['due_date']);
            $table->dropIndex(['assigned_to', 'status']);
            $table->dropIndex(['assigned_to', 'due_date']);
        });

        Schema::table('ticket_messages', function (Blueprint $table) {
            $table->dropIndex(['ticket_id', 'created_at']);
        });

        Schema::table('pipeline_leads', function (Blueprint $table) {
            $table->dropIndex(['stage_id', 'moved_at']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['type']);
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropIndex(['subject_type', 'subject_id', 'event']);
        });
    }
};
