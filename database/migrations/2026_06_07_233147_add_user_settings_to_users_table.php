<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('language')->default('fr')->after('role');
            $table->string('currency')->default('MAD')->after('language');
            $table->string('timezone')->default('Africa/Casablanca')->after('currency');
            $table->string('date_format')->default('DD/MM/YYYY')->after('timezone');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['language', 'currency', 'timezone', 'date_format']);
        });
    }
};
