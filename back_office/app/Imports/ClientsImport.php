<?php

namespace App\Imports;

use App\Models\Client;
use App\Models\Category;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Illuminate\Support\Facades\Validator;

class ClientsImport implements ToCollection, WithHeadingRow, SkipsOnFailure
{
    use SkipsFailures;

    public $importedCount = 0;
    public $errors = [];

    private function val($row, ...$keys)
    {
        foreach ($keys as $key) {
            if (isset($row[$key]) && $row[$key] !== '') {
                return $row[$key];
            }
        }
        return null;
    }

    public function collection(Collection $rows)
    {
        foreach ($rows as $index => $row) {
            $name = $this->val($row, 'name', 'nom', 'nom_du_client');
            $city = $this->val($row, 'city', 'ville');
            $contactName = $this->val($row, 'contact_name', 'nom_du_contact', 'contact_name');
            $contactEmail = $this->val($row, 'contact_email', 'email', 'contact_email');
            $contactPhone = $this->val($row, 'contact_phone', 'telephone', 'téléphone');
            $priority = $this->val($row, 'priority', 'priorite', 'priorité');
            $status = $this->val($row, 'status', 'statut');
            $notes = $this->val($row, 'notes');
            $categoryName = $this->val($row, 'category', 'categorie', 'catégorie', 'category');

            $frPriority = ['basse' => 'low', 'moyenne' => 'medium', 'haute' => 'high'];
            $frStatus = ['en progression' => 'in_progress', 'converti' => 'converted'];

            if ($priority && isset($frPriority[strtolower(trim($priority))])) {
                $priority = $frPriority[strtolower(trim($priority))];
            }
            if ($status && isset($frStatus[strtolower(trim($status))])) {
                $status = $frStatus[strtolower(trim($status))];
            }

            if (empty($name)) {
                $this->errors[] = "Ligne " . ($index + 2) . ": Le nom du client est requis (colonne 'name', 'nom' ou 'Nom du Client')";
                continue;
            }

            $data = [
                'name' => $name,
                'city' => $city,
                'contact_name' => $contactName,
                'contact_email' => $contactEmail,
                'contact_phone' => $contactPhone,
                'priority' => $priority,
                'status' => $status,
                'notes' => $notes,
                'category' => $categoryName,
            ];

            $validator = Validator::make(array_filter($data, fn($v) => $v !== null), [
                'name' => 'required|string|max:255',
                'city' => 'nullable|string|max:255',
                'contact_name' => 'nullable|string|max:255',
                'contact_email' => 'nullable|email|max:255',
                'contact_phone' => 'nullable|string|max:30',
                'priority' => 'nullable|in:low,medium,high',
                'status' => 'nullable|in:in_progress,converted',
                'notes' => 'nullable|string',
                'category' => 'nullable|string|max:255',
            ], [
                'name.required' => 'Le nom du client est requis',
                'name.max' => 'Le nom ne doit pas dépasser 255 caractères',
                'contact_email.email' => "L'email doit être valide",
                'priority.in' => 'La priorité doit être: low, medium ou high',
                'status.in' => 'Le statut doit être: in_progress ou converted',
            ]);

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $error) {
                    $this->errors[] = "Ligne " . ($index + 2) . ": " . $error;
                }
                continue;
            }

            try {
                $categoryId = null;
                if (!empty($categoryName)) {
                    $category = Category::where('name', $categoryName)->first();
                    $categoryId = $category?->id;
                }

                $existingClient = Client::where('name', $name)
                    ->when(!empty($contactEmail), function ($query) use ($contactEmail) {
                        return $query->orWhere('contact_email', $contactEmail);
                    })
                    ->first();

                if ($existingClient) {
                    $existingClient->update([
                        'city' => $city ?? $existingClient->city,
                        'contact_name' => $contactName ?? $existingClient->contact_name,
                        'contact_email' => $contactEmail ?? $existingClient->contact_email,
                        'contact_phone' => $contactPhone ?? $existingClient->contact_phone,
                        'priority' => $priority ?? $existingClient->priority,
                        'status' => $status ?? $existingClient->status,
                        'notes' => $notes ?? $existingClient->notes,
                        'category_id' => $categoryId ?? $existingClient->category_id,
                    ]);
                    $this->importedCount++;
                } else {
                    Client::create([
                        'name' => $name,
                        'city' => $city,
                        'contact_name' => $contactName,
                        'contact_email' => $contactEmail,
                        'contact_phone' => $contactPhone,
                        'priority' => $priority ?? 'medium',
                        'status' => $status ?? 'in_progress',
                        'notes' => $notes,
                        'category_id' => $categoryId,
                    ]);
                    $this->importedCount++;
                }
            } catch (\Exception $e) {
                $this->errors[] = "Ligne " . ($index + 2) . ": " . $e->getMessage();
            }
        }
    }
}
