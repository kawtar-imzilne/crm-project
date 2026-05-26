<?php

namespace App\Observers;

use App\Models\Lead;
use App\Models\Client;
use App\Services\ObjectiveService;

class LeadObserver
{
    public function created(Lead $lead): void
    {
        $this->syncConvertedClient($lead);
    }

    public function updated(Lead $lead): void
    {
        if (!$lead->wasChanged(['status', 'name', 'city', 'contact_name', 'contact_email', 'contact_phone', 'category_id', 'priority'])) {
            return;
        }

        $this->syncConvertedClient($lead);
    }

    protected function syncConvertedClient(Lead $lead): void
    {
        $client = Client::where('lead_id', $lead->id)->first();

        if ($lead->status === 'converted') {
            $data = [
                'lead_id' => $lead->id,
                'name' => $lead->name,
                'city' => $lead->city,
                'contact_name' => $lead->contact_name,
                'contact_email' => $lead->contact_email,
                'contact_phone' => $lead->contact_phone,
                'category_id' => $lead->category_id,
                'status' => 'converted',
                'priority' => $lead->priority,
            ];

            if ($client) {
                $client->update($data);
            } else {
                Client::create($data);
            }

            // Rafraîchir les objectifs associés au lead (au cas où il est attaché à des objectifs)
            try {
                app(ObjectiveService::class)->refreshObjectivesForLead($lead);
            } catch (\Throwable $e) {
                // noop - on ne veut pas interrompre la synchronisation client pour une erreur d'objectif
            }

            return;
        }

        if ($client) {
            $client->delete();

            // Si le lead n'est plus converti, rafraîchir aussi les objectifs associés
            try {
                app(ObjectiveService::class)->refreshObjectivesForLead($lead);
            } catch (\Throwable $e) {
                // noop
            }
        }
    }
}
