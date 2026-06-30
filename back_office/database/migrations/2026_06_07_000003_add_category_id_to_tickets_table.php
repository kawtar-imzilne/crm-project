<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            if (!Schema::hasColumn('tickets', 'category_id')) {
                $table->foreignId('category_id')->nullable()->after('description')->constrained('ticket_categories')->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            if (Schema::hasColumn('tickets', 'category_id')) {
                $table->dropForeignKeyIfExists('tickets_category_id_foreign');
                $table->dropColumn('category_id');
            }
        });
    }
};
