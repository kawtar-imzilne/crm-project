<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('objective_types')->whereIn('key', ['conversion', 'new_clients'])->delete();
    }

    public function down(): void
    {
        // No restoration - these types are removed permanently
    }
};
