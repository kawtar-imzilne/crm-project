<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Ajouter les colonnes manquantes à la table tickets
        Schema::table('tickets', function (Blueprint $table) {
            // Ajouter ticket_number (unique) - pour avoir des identifiants comme TK-001, TK-002, etc.
            $table->string('ticket_number')->unique()->after('id');
            
            // Ajouter category - pour classifier les tickets (Technique, Facturation, Général, Abonnement)
            $table->enum('category', ['Technique', 'Facturation', 'Général', 'Abonnement'])
                  ->default('Général')
                  ->after('description');
            
            // Ajouter assigned_to - pour assigner le ticket à un utilisateur
            $table->foreignId('assigned_to')
                  ->nullable()
                  ->after('category')
                  ->constrained('users')
                  ->nullOnDelete();
        });
        
        // Ajouter un index pour optimiser les recherches par numéro de ticket
        Schema::table('tickets', function (Blueprint $table) {
            $table->index('ticket_number');
            $table->index(['status', 'priority']); // Index composite pour les filtres
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Supprimer les index d'abord
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropIndex(['ticket_number']);
            $table->dropIndex(['status', 'priority']);
        });
        
        // Supprimer les colonnes ajoutées
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropForeign(['assigned_to']);
            $table->dropColumn(['ticket_number', 'category', 'assigned_to']);
        });
    }
};