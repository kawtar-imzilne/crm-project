<?php

namespace App\Exports;

use App\Models\Client;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ClientsExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    protected $filters;

    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Client::query()->with('category');

        if (!empty($this->filters['status'])) {
            $query->where('status', $this->filters['status']);
        }

        if (!empty($this->filters['city'])) {
            $query->where('city', 'like', '%' . $this->filters['city'] . '%');
        }

        if (!empty($this->filters['priority'])) {
            $query->where('priority', $this->filters['priority']);
        }

        if (!empty($this->filters['category_id'])) {
            $query->where('category_id', $this->filters['category_id']);
        }

        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('contact_email', 'like', "%{$search}%")
                  ->orWhere('contact_phone', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%");
            });
        }

        return $query->orderBy('created_at', 'desc');
    }

    public function headings(): array
    {
        return [
            'ID',
            'Nom du Client',
            'Ville',
            'Nom du Contact',
            'Email',
            'Téléphone',
            'Priorité',
            'Statut',
            'Catégorie',
            'Notes',
            'Date de création',
            'Dernière modification',
        ];
    }

    public function map($client): array
    {
        $statusLabels = [
            'in_progress' => 'En progression',
            'converted'   => 'Converti',
        ];

        $priorityLabels = [
            'low'    => 'Basse',
            'medium' => 'Moyenne',
            'high'   => 'Haute',
        ];

        return [
            $client->id,
            $client->name,
            $client->city ?? '-',
            $client->contact_name ?? '-',
            $client->contact_email ?? '-',
            $client->contact_phone ?? '-',
            $priorityLabels[$client->priority] ?? $client->priority,
            $statusLabels[$client->status] ?? $client->status,
            $client->category?->name ?? '-',
            $client->notes ?? '-',
            $client->created_at ? $client->created_at->format('d/m/Y H:i') : '-',
            $client->updated_at ? $client->updated_at->format('d/m/Y H:i') : '-',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 12]],
        ];
    }
}
