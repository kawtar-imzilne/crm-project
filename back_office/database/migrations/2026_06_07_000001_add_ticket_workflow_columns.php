<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('color', 24)->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['is_active', 'sort_order']);
        });

        Schema::table('tickets', function (Blueprint $table) {
            if (!Schema::hasColumn('tickets', 'assigned_agent_id')) {
                $table->foreignId('assigned_agent_id')->nullable()->after('assigned_to')->constrained('users')->nullOnDelete();
            }

            if (!Schema::hasColumn('tickets', 'category_id')) {
                $table->foreignId('category_id')->nullable()->after('description')->constrained('ticket_categories')->nullOnDelete();
            }

            if (!Schema::hasColumn('tickets', 'source')) {
                $table->string('source', 50)->nullable()->after('category');
            }

            if (!Schema::hasColumn('tickets', 'due_at')) {
                $table->timestamp('due_at')->nullable()->after('assigned_to');
            }

            if (!Schema::hasColumn('tickets', 'last_reply_at')) {
                $table->timestamp('last_reply_at')->nullable()->after('due_at');
            }

            if (!Schema::hasColumn('tickets', 'last_customer_reply_at')) {
                $table->timestamp('last_customer_reply_at')->nullable()->after('last_reply_at');
            }

            if (!Schema::hasColumn('tickets', 'last_agent_reply_at')) {
                $table->timestamp('last_agent_reply_at')->nullable()->after('last_customer_reply_at');
            }

            if (!Schema::hasColumn('tickets', 'closed_at')) {
                $table->timestamp('closed_at')->nullable()->after('resolved_at');
            }

            if (!Schema::hasColumn('tickets', 'reopened_at')) {
                $table->timestamp('reopened_at')->nullable()->after('closed_at');
            }

            if (!Schema::hasColumn('tickets', 'last_message_at')) {
                $table->timestamp('last_message_at')->nullable()->after('reopened_at');
            }
        });

        Schema::table('ticket_messages', function (Blueprint $table) {
            if (!Schema::hasColumn('ticket_messages', 'type')) {
                $table->enum('type', ['customer_reply', 'agent_reply', 'internal_note', 'system'])->default('internal_note')->after('message');
            }
            if (!Schema::hasColumn('ticket_messages', 'direction')) {
                $table->enum('direction', ['inbound', 'outbound', 'internal'])->default('internal')->after('type');
            }
            if (!Schema::hasColumn('ticket_messages', 'source')) {
                $table->enum('source', ['ui', 'email', 'api', 'system'])->default('ui')->after('direction');
            }
            if (!Schema::hasColumn('ticket_messages', 'is_internal')) {
                $table->boolean('is_internal')->default(true)->after('source');
            }
            if (!Schema::hasColumn('ticket_messages', 'sender_name')) {
                $table->string('sender_name')->nullable()->after('sender_type');
            }
            if (!Schema::hasColumn('ticket_messages', 'sender_email')) {
                $table->string('sender_email')->nullable()->after('sender_name');
            }
            if (!Schema::hasColumn('ticket_messages', 'recipient_name')) {
                $table->string('recipient_name')->nullable()->after('sender_email');
            }
            if (!Schema::hasColumn('ticket_messages', 'recipient_email')) {
                $table->string('recipient_email')->nullable()->after('recipient_name');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_status')) {
                $table->enum('email_status', ['pending', 'queued', 'sent', 'delivered', 'failed', 'received'])->nullable()->after('recipient_email');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_message_id')) {
                $table->string('email_message_id')->nullable()->after('email_status');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_failure_reason')) {
                $table->text('email_failure_reason')->nullable()->after('email_message_id');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_sent_at')) {
                $table->timestamp('email_sent_at')->nullable()->after('email_failure_reason');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_delivered_at')) {
                $table->timestamp('email_delivered_at')->nullable()->after('email_sent_at');
            }
            if (!Schema::hasColumn('ticket_messages', 'email_received_at')) {
                $table->timestamp('email_received_at')->nullable()->after('email_delivered_at');
            }
            if (!Schema::hasColumn('ticket_messages', 'metadata')) {
                $table->json('metadata')->nullable()->after('email_received_at');
            }
        });

        Schema::create('ticket_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ticket_message_id')->nullable()->constrained('ticket_messages')->nullOnDelete();
            $table->unsignedBigInteger('uploaded_by_id')->nullable();
            $table->string('uploaded_by_type')->nullable();
            $table->string('disk')->default('public');
            $table->string('path');
            $table->string('original_name');
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size')->default(0);
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('ticket_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('actor_id')->nullable();
            $table->string('actor_type')->nullable();
            $table->string('event');
            $table->string('title');
            $table->text('description')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        try {
            if (Schema::hasColumn('tickets', 'status')) {
                DB::statement("ALTER TABLE tickets MODIFY COLUMN status ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open'");
            }
            if (Schema::hasColumn('tickets', 'priority')) {
                DB::statement("ALTER TABLE tickets MODIFY COLUMN priority ENUM('low','medium','high','urgent') NOT NULL DEFAULT 'medium'");
            }
        } catch (\Throwable $e) {
            // Some SQLite test environments do not support enum alteration.
        }

        if (Schema::hasColumn('tickets', 'assigned_agent_id') && Schema::hasColumn('tickets', 'assigned_to')) {
            DB::table('tickets')
                ->whereNull('assigned_agent_id')
                ->whereNotNull('assigned_to')
                ->update(['assigned_agent_id' => DB::raw('assigned_to')]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket_histories');
        Schema::dropIfExists('ticket_attachments');
        Schema::dropIfExists('ticket_categories');
    }
};
