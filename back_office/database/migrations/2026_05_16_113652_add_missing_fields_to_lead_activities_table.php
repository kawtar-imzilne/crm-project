<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('lead_activities', function (Blueprint $table) {
            
            // 1. Ajouter subject (titre)
            if (!Schema::hasColumn('lead_activities', 'subject')) {
                $table->string('subject')->after('id')->nullable();
            }
            
            // 2. Modifier type (ajouter task et reminder)
            DB::statement("ALTER TABLE lead_activities MODIFY COLUMN type ENUM('call', 'email', 'meeting', 'note', 'task', 'reminder') NOT NULL");
            
            // 3. Ajouter status
            if (!Schema::hasColumn('lead_activities', 'status')) {
                $table->enum('status', ['pending', 'completed', 'cancelled'])->default('pending')->after('description');
            }
            
            // 4. Ajouter due_date
            if (!Schema::hasColumn('lead_activities', 'due_date')) {
                $table->datetime('due_date')->nullable()->after('status');
            }
            
            // 5. Ajouter completed_at
            if (!Schema::hasColumn('lead_activities', 'completed_at')) {
                $table->datetime('completed_at')->nullable()->after('due_date');
            }
            
            // 6. Ajouter reminder_at
            if (!Schema::hasColumn('lead_activities', 'reminder_at')) {
                $table->datetime('reminder_at')->nullable()->after('completed_at');
            }
            
            // 7. Ajouter priority
            if (!Schema::hasColumn('lead_activities', 'priority')) {
                $table->enum('priority', ['low', 'medium', 'high'])->default('medium')->after('reminder_at');
            }
            
            // 8. Ajouter result
            if (!Schema::hasColumn('lead_activities', 'result')) {
                $table->text('result')->nullable()->after('priority');
            }
            
            // 9. Ajouter duration_minutes
            if (!Schema::hasColumn('lead_activities', 'duration_minutes')) {
                $table->integer('duration_minutes')->nullable()->after('result');
            }
            
            // 10. Soft delete
            if (!Schema::hasColumn('lead_activities', 'deleted_at')) {
                $table->softDeletes();
            }
            
            // 11. Indexes
            $table->index(['lead_id', 'status']);
            $table->index(['due_date']);
            $table->index(['type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lead_activities', function (Blueprint $table) {
            
            // Supprimer indexes
            $table->dropIndex(['lead_id', 'status']);
            $table->dropIndex(['due_date']);
            $table->dropIndex(['type']);
            
            // Supprimer colonnes
            $table->dropColumn([
                'subject',
                'status',
                'due_date',
                'completed_at',
                'reminder_at',
                'priority',
                'result',
                'duration_minutes',
                'deleted_at'
            ]);
            
            // Revenir à l'ancien type
            DB::statement("ALTER TABLE lead_activities MODIFY COLUMN type ENUM('call', 'email', 'meeting', 'note') NOT NULL");
        });
    }
};