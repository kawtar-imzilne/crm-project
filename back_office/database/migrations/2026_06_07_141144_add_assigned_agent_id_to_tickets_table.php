<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasColumn('tickets', 'assigned_agent_id')) {
            Schema::table('tickets', function (Blueprint $table) {
                $table->foreignId('assigned_agent_id')->nullable()->after('assigned_to')->constrained('users')->nullOnDelete();
            });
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
        if (Schema::hasColumn('tickets', 'assigned_agent_id')) {
            Schema::table('tickets', function (Blueprint $table) {
                $table->dropConstrainedForeignId('assigned_agent_id');
            });
        }
    }
};
