<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Pipeline;
use App\Models\PipelineStage;
use App\Models\User;
use Database\Seeders\TestDataSeeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            CategorySeeder::class,
            LeadSourceSeeder::class,
            TicketCategorySeeder::class,
            RolePermissionSeeder::class,
        ]);

        // ─── Utilisateurs de test ──────────────────────────────────────
        $users = [
            [
                'email' => 'admin@example.com',
                'name' => 'Admin User',
                'nom' => 'Admin',
                'prenom' => 'User',
                'password' => bcrypt('password'),
                'role' => 'admin',
            ],
            [
                'email' => 'sales@example.com',
                'name' => 'Sales User',
                'nom' => 'Commercial',
                'prenom' => 'User',
                'password' => bcrypt('password'),
                'role' => 'sales',
            ],
            [
                'email' => 'support@example.com',
                'name' => 'Support User',
                'nom' => 'Support',
                'prenom' => 'User',
                'password' => bcrypt('password'),
                'role' => 'support',
            ],
            [
                'email' => 'viewer@example.com',
                'name' => 'Viewer User',
                'nom' => 'Viewer',
                'prenom' => 'User',
                'password' => bcrypt('password123'),
                'role' => 'viewer',
            ],
        ];

        foreach ($users as $user) {
            User::firstOrCreate(['email' => $user['email']], $user);
        }

        // ─── Pipeline ──────────────────────────────────────────────────
        $pipeline = Pipeline::firstOrCreate(['name' => 'Sales Pipeline']);

        $stages = [
            ['name' => 'Nouveau', 'position' => 1],
            ['name' => 'Contacté', 'position' => 2],
            ['name' => 'Négociation', 'position' => 3],
            ['name' => 'Converti', 'position' => 4],
            ['name' => 'Perdu', 'position' => 5],
        ];

        foreach ($stages as $stage) {
            PipelineStage::firstOrCreate(
                [
                    'pipeline_id' => $pipeline->id,
                    'name' => $stage['name'],
                ],
                ['position' => $stage['position']]
            );
        }

        // ─── Données de test riches ──────────────────────────────────
        $this->call(TestDataSeeder::class);

    }
}
