<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Fix payments status to include 'refunded'
        DB::statement("ALTER TABLE payments MODIFY COLUMN status VARCHAR(20) NOT NULL DEFAULT 'pending'");

        // Fix invoices status to support all InvoiceStatus values
        DB::statement("ALTER TABLE invoices MODIFY COLUMN status VARCHAR(20) NOT NULL DEFAULT 'pending'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE payments MODIFY COLUMN status ENUM('paid', 'pending', 'failed') NOT NULL DEFAULT 'pending'");
        DB::statement("ALTER TABLE invoices MODIFY COLUMN status ENUM('pending', 'paid', 'cancelled') NOT NULL DEFAULT 'pending'");
    }
};
