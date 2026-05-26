<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        DB::statement("UPDATE objectives SET status = 'late' WHERE status = 'failed'");

        DB::statement("ALTER TABLE objectives MODIFY COLUMN status ENUM('pending','in_progress','achieved','at_risk','late') NOT NULL DEFAULT 'pending'");
        DB::statement("ALTER TABLE objectives MODIFY COLUMN type ENUM('revenue','leads','conversion','meetings','new_clients','calls') NOT NULL");
    }

    public function down()
    {
        DB::statement("UPDATE objectives SET status = 'failed' WHERE status = 'late'");
        DB::statement("UPDATE objectives SET status = 'in_progress' WHERE status = 'at_risk'");
        DB::statement("UPDATE objectives SET type = 'revenue' WHERE type NOT IN ('revenue','leads','conversion','meetings')");

        DB::statement("ALTER TABLE objectives MODIFY COLUMN type ENUM('revenue','leads','conversion','meetings') NOT NULL");
        DB::statement("ALTER TABLE objectives MODIFY COLUMN status ENUM('pending','in_progress','achieved','failed') NOT NULL DEFAULT 'pending'");
    }
};
