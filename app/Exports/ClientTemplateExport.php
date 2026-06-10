<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ClientTemplateExport implements FromArray, WithHeadings, ShouldAutoSize, WithStyles
{
    public function array(): array
    {
        return [
            ['Exemple SARL', 'Rabat', 'Fatima Zahra', 'fatima@example.com', '0612345679', 'high', 'in_progress', 'Client fidèle depuis 2023', 'Entreprise'],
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
            'notes',
            'category',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 12, 'color' => ['rgb' => 'FFFFFF']], 'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '3B82F6']]],
        ];
    }
}
