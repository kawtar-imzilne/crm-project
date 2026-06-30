<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('activity_logs', function (Blueprint $table) {
            if (!Schema::hasColumn('activity_logs', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('activity_logs', 'ticket_id')) {
                $table->foreignId('ticket_id')->nullable()->after('user_id')->constrained('tickets')->nullOnDelete();
            }
            if (!Schema::hasColumn('activity_logs', 'email_id')) {
                $table->foreignId('email_id')->nullable()->after('ticket_id')->constrained('emails')->nullOnDelete();
            }
            if (!Schema::hasColumn('activity_logs', 'action')) {
                $table->string('action')->nullable()->after('email_id');
            }
            if (!Schema::hasColumn('activity_logs', 'description')) {
                $table->text('description')->nullable()->after('action');
            }
            if (!Schema::hasColumn('activity_logs', 'old_value')) {
                $table->json('old_value')->nullable()->after('description');
            }
            if (!Schema::hasColumn('activity_logs', 'new_value')) {
                $table->json('new_value')->nullable()->after('old_value');
            }
            if (!Schema::hasColumn('activity_logs', 'ip_address')) {
                $table->string('ip_address', 45)->nullable()->after('new_value');
            }
        });
    }

    public function down(): void
    {
        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropForeign(['ticket_id']);
            $table->dropForeign(['email_id']);
            $table->dropColumn(['user_id', 'ticket_id', 'email_id', 'action', 'description', 'old_value', 'new_value', 'ip_address']);
        });
    }
};
