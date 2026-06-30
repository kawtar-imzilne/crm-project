<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class LeadTemplateExport implements FromArray, WithHeadings, ShouldAutoSize, WithStyles
{
    public function array(): array
    {
        return [
            ['Exemple SARL', 'Casablanca', 'Ahmed Benali', 'ahmed@example.com', '0612345678', 'medium', 'new', '123 Rue de la Liberté', 7, 50000],
        ];
    }

    public function headings(): array
    {
        return [
            'name',
            'city',
            'contact_name',
            'contact_email',
            'contact_phone',
            'priority',
            'status',
            'address',
            'interest_level',
            'potential_value',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 12, 'color' => ['rgb' => 'FFFFFF']], 'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '3B82F6']]],
        ];
    }
}
