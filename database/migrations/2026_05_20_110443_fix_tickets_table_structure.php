<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('tickets')) {
            Schema::create('tickets', function (Blueprint $table) {
                $table->id();
                $table->string('ticket_number')->unique();
                $table->foreignId('client_id')->constrained()->cascadeOnDelete();
                $table->string('subject');
                $table->text('description')->nullable();
                $table->string('category')->nullable();
                $table->enum('status', ['open', 'in_progress', 'resolved', 'closed'])->default('open');
                $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
                
                // Traçabilité - Qui a créé
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->string('created_by_type')->default('support'); // admin, support, client
                
                // Qui est assigné
                $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
                
                // Solution et résolution
                $table->text('solution')->nullable();
                $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('resolved_at')->nullable();
                $table->timestamp('email_sent_at')->nullable();
                
                $table->timestamps();
                
                // Index pour recherches
                $table->index('status');
                $table->index('priority');
                $table->index('created_by');
                $table->index('assigned_to');
            });

            return;
        }

        Schema::table('tickets', function (Blueprint $table) {
            if (!Schema::hasColumn('tickets', 'ticket_number')) {
                $table->string('ticket_number')->nullable()->unique()->after('id');
            }
            if (!Schema::hasColumn('tickets', 'category')) {
                $table->string('category')->nullable()->after('description');
            }
            if (!Schema::hasColumn('tickets', 'created_by')) {
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('priority');
            }
            if (!Schema::hasColumn('tickets', 'created_by_type')) {
                $table->string('created_by_type')->default('support')->after('created_by');
            }
            if (!Schema::hasColumn('tickets', 'assigned_to')) {
                $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete()->after('created_by_type');
            }
            if (!Schema::hasColumn('tickets', 'solution')) {
                $table->text('solution')->nullable()->after('assigned_to');
            }
            if (!Schema::hasColumn('tickets', 'resolved_by')) {
                $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete()->after('solution');
            }
            if (!Schema::hasColumn('tickets', 'resolved_at')) {
                $table->timestamp('resolved_at')->nullable()->after('resolved_by');
            }
            if (!Schema::hasColumn('tickets', 'email_sent_at')) {
                $table->timestamp('email_sent_at')->nullable()->after('resolved_at');
            }
        });

        if (Schema::hasColumn('tickets', 'status')) {
            DB::statement("ALTER TABLE tickets MODIFY COLUMN status ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open'");
        }
        if (Schema::hasColumn('tickets', 'priority')) {
            DB::statement("ALTER TABLE tickets MODIFY COLUMN priority ENUM('low','medium','high','urgent') NOT NULL DEFAULT 'medium'");
        }
        if (Schema::hasColumn('tickets', 'category')) {
            DB::statement("ALTER TABLE tickets MODIFY COLUMN category VARCHAR(255) NULL");
        }

        if (Schema::hasColumn('tickets', 'ticket_number')) {
            DB::table('tickets')
                ->whereNull('ticket_number')
                ->orderBy('id')
                ->get(['id'])
                ->each(function ($ticket) {
                    DB::table('tickets')
                        ->where('id', $ticket->id)
                        ->update(['ticket_number' => 'TK-' . str_pad($ticket->id, 4, '0', STR_PAD_LEFT)]);
                });
        }
    }

    public function down()
    {
        Schema::dropIfExists('tickets');
    }
};