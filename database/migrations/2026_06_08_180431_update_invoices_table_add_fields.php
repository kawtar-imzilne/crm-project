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
        // Add invoice_number column first if it doesn't exist
        Schema::table('invoices', function (Blueprint $table) {
            $table->string('invoice_number')->nullable()->after('id');
        });

        // Generate invoice numbers for existing records
        $invoices = DB::table('invoices')->get();
        foreach ($invoices as $invoice) {
            $invoiceNumber = 'INV-'.str_pad($invoice->id, 6, '0', STR_PAD_LEFT);
            DB::table('invoices')->where('id', $invoice->id)->update(['invoice_number' => $invoiceNumber]);
        }

        Schema::table('invoices', function (Blueprint $table) {
            $table->string('invoice_number')->nullable(false)->change();
            $table->unique('invoice_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->dropUnique(['invoice_number']);
            $table->dropColumn('invoice_number');
        });
    }
};
