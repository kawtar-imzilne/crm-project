<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->decimal('amount', 12, 2)->default(0)->after('client_id');
        });

        \Illuminate\Support\Facades\DB::statement('UPDATE invoices SET amount = total_amount');

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn('total_amount');
        });
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->decimal('total_amount', 12, 2)->default(0)->after('client_id');
        });

        \Illuminate\Support\Facades\DB::statement('UPDATE invoices SET total_amount = amount');

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn('amount');
        });
    }
};
