<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ObjectiveTypeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            ['key' => 'revenue', 'name' => 'Chiffre d\'affaires', 'icon' => 'CircleDollarSign', 'color' => '#10B981', 'unit' => 'MAD', 'sort_order' => 1],
            ['key' => 'leads', 'name' => 'Leads convertis', 'icon' => 'Users', 'color' => '#3B82F6', 'unit' => 'Leads', 'sort_order' => 2],
            ['key' => 'conversion', 'name' => 'Taux de conversion', 'icon' => 'TrendingUp', 'color' => '#8B5CF6', 'unit' => '%', 'sort_order' => 3],
            ['key' => 'meetings', 'name' => 'Rendez-vous', 'icon' => 'CalendarDays', 'color' => '#F59E0B', 'unit' => 'Rendez-vous', 'sort_order' => 4],
            ['key' => 'new_clients', 'name' => 'Nouveaux clients', 'icon' => 'UserPlus', 'color' => '#EC4899', 'unit' => 'Clients', 'sort_order' => 5],
            ['key' => 'calls', 'name' => 'Appels', 'icon' => 'Phone', 'color' => '#06B6D4', 'unit' => 'Appels', 'sort_order' => 6],
        ];

        foreach ($types as $type) {
            DB::table('objective_types')->updateOrInsert(
                ['key' => $type['key']],
                $type
            );
        }
    }
}
