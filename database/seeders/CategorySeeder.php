<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('categories')->insert([
    ['name' => 'Marketing Digital'],
    ['name' => 'E-commerce'],
    ['name' => 'Immobilier'],
    ['name' => 'Automobile'],
    ['name' => 'Restaurants & Cafés'],
    ['name' => 'Santé & Beauté'],
    ['name' => 'Éducation & Formation'],
    ['name' => 'Tourisme & Voyage'],
    ['name' => 'Startups & SaaS'],
    ['name' => 'Services Professionnels'],
]);
    }
}
