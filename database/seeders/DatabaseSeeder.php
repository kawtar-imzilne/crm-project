<?php

namespace Database\Seeders;

use App\Models\User;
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
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Test User',
            'nom' => 'Test',
            'prenom' => 'User',
            'email' => 'test@example.com',
            'password' => bcrypt('password123'),
            'role' => 'viewer',
        ]);

        User::factory()->create([
            'name' => 'Admin User',
            'nom' => 'Admin',
            'prenom' => 'User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        // Example test data for overdue invoice
        \App\Models\Client::factory()->create();
        \App\Models\Invoice::create([
            'client_id' => 1,
            'total_amount' => 100.00,
            'status' => 'unpaid',
            'issued_date' => now()->subDays(30),
            'due_date' => now()->subDays(5), // Past due date
        ]);

    }
}
