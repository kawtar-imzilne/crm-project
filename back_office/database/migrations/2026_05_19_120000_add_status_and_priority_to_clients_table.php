<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('clients', 'status')) {
            Schema::table('clients', function (Blueprint $table) {
                $table->string('status')->nullable()->after('category_id');
            });
        }

        if (!Schema::hasColumn('clients', 'priority')) {
            Schema::table('clients', function (Blueprint $table) {
                $table->string('priority')->nullable()->after('status');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('clients', 'status')) {
            Schema::table('clients', function (Blueprint $table) {
                $table->dropColumn('status');
            });
        }

        if (Schema::hasColumn('clients', 'priority')) {
            Schema::table('clients', function (Blueprint $table) {
                $table->dropColumn('priority');
            });
        }
    }
};
