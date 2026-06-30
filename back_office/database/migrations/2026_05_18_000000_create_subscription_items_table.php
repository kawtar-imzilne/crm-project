<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Crée la table subscription_items pour supporter plusieurs produits par abonnement
     * C'est le pendant de invoice_items mais pour les abonnements
     */
    public function up(): void
    {
        // Ajouter des colonnes manquantes à subscriptions
        if (Schema::hasTable('subscriptions')) {
            Schema::table('subscriptions', function (Blueprint $table) {
                if (!Schema::hasColumn('subscriptions', 'billing_cycle')) {
                    $table->enum('billing_cycle', ['monthly', 'yearly'])->default('monthly')->after('type');
                }
                if (!Schema::hasColumn('subscriptions', 'auto_renew')) {
                    $table->boolean('auto_renew')->default(true)->after('status');
                }
                if (!Schema::hasColumn('subscriptions', 'next_invoice_date')) {
                    $table->date('next_invoice_date')->nullable()->after('end_date');
                }
                if (!Schema::hasColumn('subscriptions', 'notes')) {
                    $table->text('notes')->nullable()->after('auto_renew');
                }
                if (!Schema::hasColumn('subscriptions', 'currency')) {
                    $table->string('currency', 3)->default('EUR')->after('notes');
                }
            });
        }

        // Créer la table subscription_items
        Schema::create('subscription_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            
            // Quantité et prix
            $table->integer('quantity')->default(1);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('tax_rate', 5, 2)->default(0); // Taux TVA en pourcentage
            $table->decimal('total_price', 12, 2)->storedAs('quantity * unit_price - discount + (quantity * unit_price - discount) * tax_rate / 100');
            
            // Snapshot du produit pour audit
            $table->json('product_snapshot')->nullable();
            
            // Métadonnées flexibles
            $table->json('metadata')->nullable();
            
            // Timestamps
            $table->timestamps();
            
            // Index pour performance
            $table->index('subscription_id');
            $table->index('product_id');
        });

        // Créer la table subscription_invoices (relation entre abonnement et facture générée)
        if (!Schema::hasTable('subscription_invoices')) {
            Schema::create('subscription_invoices', function (Blueprint $table) {
                $table->id();
                $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
                $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
                $table->string('invoice_type')->default('renewal'); // renewal, prorata, addon, etc.
                $table->date('period_start');
                $table->date('period_end');
                $table->timestamps();
                
                $table->unique(['subscription_id', 'invoice_id']);
                $table->index('subscription_id');
                $table->index('invoice_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscription_invoices');
        Schema::dropIfExists('subscription_items');
        
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumnIfExists('billing_cycle');
            $table->dropColumnIfExists('auto_renew');
            $table->dropColumnIfExists('next_invoice_date');
            $table->dropColumnIfExists('notes');
            $table->dropColumnIfExists('currency');
        });
    }
};
