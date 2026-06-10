<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'subscription_id' => $this->subscription_id,
            'invoice_number' => $this->invoice_number,
            'total_amount' => $this->total_amount,
            'status' => $this->status,
            'issued_date' => $this->issued_date?->toDateString(),
            'due_date' => $this->due_date?->toDateString(),
            'client' => new ClientResource($this->whenLoaded('client')),
            'subscription' => new SubscriptionResource($this->whenLoaded('subscription')),
            'items' => InvoiceItemResource::collection($this->whenLoaded('items')),
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),
            'activity_logs' => ActivityLogResource::collection($this->whenLoaded('activityLogs')),
            'paid_amount' => $this->paid_amount,
            'due_amount' => $this->due_amount,
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
        ];
    }
}
