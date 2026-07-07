<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class QuoteResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'quote_number' => $this->quote_number,
            'amount' => (float) $this->amount,
            'discount' => (float) $this->discount,
            'tax' => (float) $this->tax,
            'status' => $this->status,
            'currency' => $this->currency,
            'issue_date' => $this->issue_date?->toDateString(),
            'validity_date' => $this->validity_date?->toDateString(),
            'expiry_date' => $this->expiry_date?->toDateString(),
            'notes' => $this->notes,
            'terms' => $this->terms,
            'client' => new ClientResource($this->whenLoaded('client')),
            'items' => QuoteItemResource::collection($this->whenLoaded('items')),
            'activity_logs' => ActivityLogResource::collection($this->whenLoaded('activityLogs')),
            'creator' => $this->whenLoaded('creator', fn () => [
                'id' => $this->creator->id,
                'name' => $this->creator->name,
                'email' => $this->creator->email,
            ]),
            'subtotal' => $this->subtotal,
            'discount_amount' => $this->discount_amount,
            'tax_amount' => $this->tax_amount,
            'total' => $this->total,
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
        ];
    }
}
