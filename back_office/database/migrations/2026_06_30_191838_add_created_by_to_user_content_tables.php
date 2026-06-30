<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('notes');
        });
        Schema::table('invoices', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('due_date');
        });
        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('notes');
        });
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('clients', fn(Blueprint $t) => $t->dropForeign(['created_by']));
        Schema::table('invoices', fn(Blueprint $t) => $t->dropForeign(['created_by']));
        Schema::table('payments', fn(Blueprint $t) => $t->dropForeign(['created_by']));
        Schema::table('products', fn(Blueprint $t) => $t->dropForeign(['created_by']));

        Schema::table('clients', fn(Blueprint $t) => $t->dropColumn('created_by'));
        Schema::table('invoices', fn(Blueprint $t) => $t->dropColumn('created_by'));
        Schema::table('payments', fn(Blueprint $t) => $t->dropColumn('created_by'));
        Schema::table('products', fn(Blueprint $t) => $t->dropColumn('created_by'));
    }
};
