<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            if (!Schema::hasColumn('tickets', 'client_email')) {
                $table->string('client_email')->nullable()->after('client_id');
            }
            if (!Schema::hasColumn('tickets', 'email_thread_id')) {
                $table->string('email_thread_id')->nullable()->after('client_email');
            }
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropColumn(['client_email', 'email_thread_id']);
        });
    }
};
