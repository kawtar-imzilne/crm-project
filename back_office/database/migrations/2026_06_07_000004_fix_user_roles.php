<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Update users with NULL or 'viewer' role to 'support'
        DB::table('users')
            ->whereNull('role')
            ->orWhere('role', 'viewer')
            ->update(['role' => 'support']);
    }

    public function down(): void
    {
        // Revert is optional - users stay as support
    }
};
