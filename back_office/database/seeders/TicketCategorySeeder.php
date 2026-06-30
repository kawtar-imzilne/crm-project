<?php

namespace Database\Seeders;

use App\Models\TicketCategory;
use Illuminate\Database\Seeder;

class TicketCategorySeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'Technical Issue', 'slug' => 'technical-issue', 'color' => '#3b82f6', 'sort_order' => 1],
            ['name' => 'Billing', 'slug' => 'billing', 'color' => '#f59e0b', 'sort_order' => 2],
            ['name' => 'Account', 'slug' => 'account', 'color' => '#8b5cf6', 'sort_order' => 3],
            ['name' => 'Website', 'slug' => 'website', 'color' => '#10b981', 'sort_order' => 4],
            ['name' => 'General', 'slug' => 'general', 'color' => '#64748b', 'sort_order' => 5],
        ];

        foreach ($items as $item) {
            TicketCategory::firstOrCreate(['slug' => $item['slug']], $item);
        }
    }
}
