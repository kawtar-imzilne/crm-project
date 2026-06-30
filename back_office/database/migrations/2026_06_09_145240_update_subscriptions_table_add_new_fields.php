<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            if (!Schema::hasColumn('subscriptions', 'subscription_number')) {
                $table->string('subscription_number')->unique()->nullable();
            }
            if (!Schema::hasColumn('subscriptions', 'plan_name')) {
                $table->string('plan_name')->nullable();
            }
            if (!Schema::hasColumn('subscriptions', 'renewal_date')) {
                $table->date('renewal_date')->nullable();
            }
            if (!Schema::hasColumn('subscriptions', 'discount')) {
                $table->decimal('discount', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('subscriptions', 'tax')) {
                $table->decimal('tax', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('subscriptions', 'total_amount')) {
                $table->decimal('total_amount', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('subscriptions', 'payment_method')) {
                $table->string('payment_method')->nullable();
            }
            if (!Schema::hasColumn('subscriptions', 'payment_status')) {
                $table->string('payment_status')->default('pending');
            }
            DB::statement("ALTER TABLE subscriptions MODIFY COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active'");
            if (!Schema::hasColumn('subscriptions', 'created_by')) {
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn([
                'subscription_number',
                'plan_name',
                'renewal_date',
                'discount',
                'tax',
                'total_amount',
                'payment_method',
                'payment_status',
                'created_by',
            ]);
        });
    }
};
