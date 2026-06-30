<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. roles table
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->unique();
            $table->string('label', 100);
            $table->text('description')->nullable();
            $table->boolean('is_system')->default(true);
            $table->timestamps();
        });

        // 2. permissions table
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('module', 50);
            $table->string('action', 50);
            $table->string('label', 100);
            $table->timestamps();
        });

        // 3. pivot role_has_permissions
        Schema::create('role_has_permissions', function (Blueprint $table) {
            $table->foreignId('role_id')->constrained()->onDelete('cascade');
            $table->foreignId('permission_id')->constrained()->onDelete('cascade');
            $table->primary(['role_id', 'permission_id']);
        });

        // 4. pivot user_has_roles (optional multi-role)
        Schema::create('user_has_roles', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('role_id')->constrained()->onDelete('cascade');
            $table->primary(['user_id', 'role_id']);
        });

        // Seed default roles
        DB::table('roles')->insert([
            ['name' => 'admin', 'label' => 'Admin', 'description' => 'Accès complet à tous les modules', 'is_system' => true, 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'sales', 'label' => 'Commercial', 'description' => 'Accès aux modules commerciaux et ventes', 'is_system' => true, 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'support', 'label' => 'Agent Support', 'description' => 'Accès aux modules de support et tickets', 'is_system' => true, 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'viewer', 'label' => 'Viewer', 'description' => 'Accès en lecture seule', 'is_system' => true, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('user_has_roles');
        Schema::dropIfExists('role_has_permissions');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
    }
};
