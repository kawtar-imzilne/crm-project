<?php

namespace App\Imports;

use App\Models\Lead;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class LeadsImport implements ToCollection, WithHeadingRow, SkipsOnFailure
{
    use SkipsFailures;

    public $importedCount = 0;
    public $errors = [];

    // Mapping des colonnes possibles
    private $columnMapping = [
        'name' => ['name', 'nom', 'nom_du_lead', 'lead_name', 'lead name'],
        'city' => ['city', 'ville', 'city_name', 'ville_du_lead'],
        'contact_name' => ['contact_name', 'nom_du_contact', 'contact name', 'contact_person', 'contact person'],
        'contact_email' => ['contact_email', 'email', 'contact email', 'email_address'],
        'contact_phone' => ['contact_phone', 'telephone', 'téléphone', 'phone', 'contact phone', 'mobile'],
        'priority' => ['priority', 'priorite', 'priorité', 'prio'],
        'status' => ['status', 'statut', 'etat', 'état'],
    ];

    private function findColumn($row, $field)
    {
        $possibleNames = $this->columnMapping[$field] ?? [];
        foreach ($possibleNames as $name) {
            // Vérifier exact match
            if (isset($row[$name])) {
                return $row[$name];
            }
            // Vérifier case-insensitive
            foreach ($row as $key => $value) {
                if (strtolower($key) === strtolower($name)) {
                    return $value;
                }
            }
        }
        return null;
    }

    public function collection(Collection $rows)
    {
        if ($rows->isEmpty()) {
            $this->errors[] = "Le fichier est vide ou n'a pas d'en-têtes valides";
            return;
        }

        // Log les en-têtes pour debug
        $firstRow = $rows->first();
        Log::info('Colonnes trouvées dans le fichier:', array_keys($firstRow->toArray()));

        foreach ($rows as $index => $row) {
            // Chercher les valeurs dans les colonnes possibles
            $name = $this->findColumn($row, 'name');
            $city = $this->findColumn($row, 'city');
            $contactName = $this->findColumn($row, 'contact_name');
            $contactEmail = $this->findColumn($row, 'contact_email');
            $contactPhone = $this->findColumn($row, 'contact_phone');
            $priority = $this->findColumn($row, 'priority');
            $status = $this->findColumn($row, 'status');

            // Nettoyer les valeurs
            $name = $name ? trim($name) : null;
            $city = $city ? trim($city) : null;
            $contactName = $contactName ? trim($contactName) : null;
            $contactEmail = $contactEmail ? trim($contactEmail) : null;
            $contactPhone = $contactPhone ? trim($contactPhone) : null;
            $priority = $priority ? trim($priority) : null;
            $status = $status ? trim($status) : null;

            // Conversion des valeurs françaises
            $frPriority = ['basse' => 'low', 'moyenne' => 'medium', 'haute' => 'high'];
            $frStatus = ['nouveau' => 'new', 'contacté' => 'contacted', 'négociation' => 'negotiation', 'converti' => 'converted', 'perdu' => 'lost'];

            if ($priority && isset($frPriority[strtolower($priority)])) {
                $priority = $frPriority[strtolower($priority)];
            }
            if ($status && isset($frStatus[strtolower($status)])) {
                $status = $frStatus[strtolower($status)];
            }

            // Validation du nom
            if (empty($name)) {
                $this->errors[] = "Ligne " . ($index + 2) . ": Le nom du lead est requis. Colonnes acceptées: " . implode(', ', $this->columnMapping['name']);
                continue;
            }

            // Validation du téléphone (optionnel)
            if (!empty($contactPhone) && !is_string($contactPhone)) {
                $contactPhone = (string) $contactPhone;
            }

            // Validation des données
            $validator = Validator::make(
                [
                    'name' => $name,
                    'city' => $city,
                    'contact_name' => $contactName,
                    'contact_email' => $contactEmail,
                    'contact_phone' => $contactPhone,
                    'priority' => $priority,
                    'status' => $status,
                ],
                [
                    'name' => 'required|string|max:255',
                    'city' => 'nullable|string|max:100',
                    'contact_name' => 'nullable|string|max:255',
                    'contact_email' => 'nullable|email|max:255',
                    'contact_phone' => 'nullable|string|max:20',
                    'priority' => 'nullable|in:low,medium,high',
                    'status' => 'nullable|in:new,contacted,negotiation,converted,lost',
                ],
                [
                    'name.required' => 'Le nom du lead est requis',
                    'contact_email.email' => "L'email doit être valide",
                    'priority.in' => 'La priorité doit être: low, medium ou high',
                    'status.in' => 'Le statut doit être: new, contacted, negotiation, converted ou lost',
                ]
            );

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $error) {
                    $this->errors[] = "Ligne " . ($index + 2) . ": " . $error;
                }
                continue;
            }

            try {
                // Chercher si le lead existe déjà
                $existingLead = Lead::where('name', $name)
                    ->when(!empty($contactEmail), function ($query) use ($contactEmail) {
                        return $query->orWhere('contact_email', $contactEmail);
                    })
                    ->first();

                $leadData = [
                    'name' => $name,
                    'city' => $city,
                    'contact_name' => $contactName,
                    'contact_email' => $contactEmail,
                    'contact_phone' => $contactPhone,
                    'priority' => $priority ?? 'medium',
                    'status' => $status ?? 'new',
                ];

                if ($existingLead) {
                    $existingLead->update($leadData);
                    $this->importedCount++;
                } else {
                    $leadData['created_by_id'] = auth()->id();
                    Lead::create($leadData);
                    $this->importedCount++;
                }
            } catch (\Exception $e) {
                $this->errors[] = "Ligne " . ($index + 2) . ": Erreur technique - " . $e->getMessage();
                Log::error('Erreur import lead:', ['error' => $e->getMessage(), 'data' => $leadData]);
            }
        }
    }
}