<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            // Ajouter l'utilisateur qui a créé le lead
            if (!Schema::hasColumn('leads', 'created_by_id')) {
                $table->foreignId('created_by_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('users')
                    ->nullOnDelete();
            }

            // Ajouter l'utilisateur qui a modifié le lead
            if (!Schema::hasColumn('leads', 'updated_by_id')) {
                $table->foreignId('updated_by_id')
                    ->nullable()
                    ->after('created_by_id')
                    ->constrained('users')
                    ->nullOnDelete();
            }

            // Ajouter l'adresse
            if (!Schema::hasColumn('leads', 'address')) {
                $table->string('address')->nullable()->after('city');
            }

            // Ajouter le téléphone fixe
            if (!Schema::hasColumn('leads', 'phone')) {
                $table->string('phone')->nullable()->after('contact_phone');
            }

            // Ajouter la valeur potentielle
            if (!Schema::hasColumn('leads', 'potential_value')) {
                $table->decimal('potential_value', 15, 2)->default(0)->after('status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropForeign(['created_by_id']);
            $table->dropForeign(['updated_by_id']);
            $table->dropColumn([
                'created_by_id',
                'updated_by_id',
                'address',
                'phone',
                'potential_value'
            ]);
        });
    }
};