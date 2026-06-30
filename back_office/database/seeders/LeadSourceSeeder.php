<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LeadSourceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('lead_sources')->insert([
    ['name' => 'Facebook Ads'],
    ['name' => 'Instagram Ads'],
    ['name' => 'Google Ads'],
    ['name' => 'Site Web'],
    ['name' => 'SEO'],
    ['name' => 'Référence'],
    ['name' => 'WhatsApp'],
    ['name' => 'Email Marketing'],
    ['name' => 'LinkedIn'],
    ['name' => 'Événement'],
    ['name' => 'Partenariat'],
]);
    }
}
