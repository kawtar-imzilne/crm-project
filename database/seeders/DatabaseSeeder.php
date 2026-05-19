<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Pipeline;
use App\Models\PipelineStage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Database\Seeders\CategorySeeder;
use Database\Seeders\LeadSourceSeeder;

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
    ]);



        // Create test user with all required fields (if it doesn't exist)
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'nom' => 'User',
                'prenom' => 'Test',
                'password' => Hash::make('password'),
            ]
        );

        // Create Pipeline with Stages (if it doesn't exist)
        $pipeline = Pipeline::firstOrCreate(
            ['name' => 'Sales Pipeline']
        );

        // Create pipeline stages if they don't exist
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
                [
                    'position' => $stage['position'],
                ]
            );
        }
    }
}
