<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            if (!Schema::hasColumn('subscriptions', 'plan_id')) {
                $table->foreignId('plan_id')->nullable()->after('product_id')->constrained('subscription_plans')->nullOnDelete();
            }
            if (!Schema::hasColumn('subscriptions', 'source')) {
                $table->string('source', 50)->default('manual')->after('status');
            }
            if (!Schema::hasColumn('subscriptions', 'origin')) {
                $table->string('origin', 50)->default('manual')->after('source');
            }
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropForeign(['plan_id']);
            $table->dropColumn(['plan_id', 'source', 'origin']);
        });
    }
};
