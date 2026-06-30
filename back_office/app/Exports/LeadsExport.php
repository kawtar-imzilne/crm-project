<?php

namespace App\Exports;

use App\Models\Lead;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class LeadsExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    protected $filters;
    
    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }
    
    public function query()
    {
        $query = Lead::query()->with(['assignedTo:id,name,prenom,nom']);
        
        if (!empty($this->filters['status'])) {
            $query->where('status', $this->filters['status']);
        }
        
        if (!empty($this->filters['city'])) {
            $query->where('city', 'like', '%' . $this->filters['city'] . '%');
        }
        
        if (!empty($this->filters['priority'])) {
            $query->where('priority', $this->filters['priority']);
        }
        
        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('contact_email', 'like', "%{$search}%")
                  ->orWhere('contact_phone', 'like', "%{$search}%");
            });
        }
        
        return $query->orderBy('created_at', 'desc');
    }
    
    public function headings(): array
    {
        return [
            'ID',
            'Nom du Lead',
            'Ville',
            'Nom du Contact',
            'Email',
            'Téléphone',
            'Priorité',
            'Statut',
            'Assigné à',
            'Date de création',
            'Dernière modification'
        ];
    }
    
    public function map($lead): array
    {
        $statusLabels = [
            'new' => 'Nouveau',
            'contacted' => 'Contacté',
            'negotiation' => 'Négociation',
            'converted' => 'Converti',
            'lost' => 'Perdu'
        ];
        
        $priorityLabels = [
            'low' => 'Basse',
            'medium' => 'Moyenne',
            'high' => 'Haute'
        ];
        
        $assignedTo = $lead->assignedTo 
            ? ($lead->assignedTo->prenom . ' ' . $lead->assignedTo->nom) 
            : 'Non assigné';
        
        return [
            $lead->id,
            $lead->name,
            $lead->city ?? '-',
            $lead->contact_name ?? '-',
            $lead->contact_email ?? '-',
            $lead->contact_phone ?? '-',
            $priorityLabels[$lead->priority] ?? $lead->priority,
            $statusLabels[$lead->status] ?? $lead->status,
            $assignedTo,
            $lead->created_at ? $lead->created_at->format('d/m/Y H:i') : '-',
            $lead->updated_at ? $lead->updated_at->format('d/m/Y H:i') : '-',
        ];
    }
    
    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 12]],
        ];
    }
}