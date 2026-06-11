<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'subscription_number' => $this->subscription_number,
            'client_id' => $this->client_id,
            'product_id' => $this->product_id,
            'plan_id' => $this->plan_id,
            'plan_name' => $this->plan_name,
            'type' => $this->type,
            'billing_cycle' => $this->billing_cycle,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'renewal_date' => $this->renewal_date?->toDateString(),
            'next_invoice_date' => $this->next_invoice_date?->toDateString(),
            'status' => $this->status,
            'source' => $this->source,
            'origin' => $this->origin,
            'auto_renew' => $this->auto_renew,
            'notes' => $this->notes,
            'currency' => $this->currency,
            'discount' => $this->discount,
            'tax' => $this->tax,
            'total_amount' => $this->total_amount,
            'payment_method' => $this->payment_method,
            'payment_status' => $this->payment_status,
            'remaining_days' => $this->remaining_days,
            'plan' => $this->whenLoaded('plan'),
            'product' => new ProductResource($this->whenLoaded('product')),
            'client' => new ClientResource($this->whenLoaded('client')),
            'items' => SubscriptionItemResource::collection($this->whenLoaded('items')),
            'invoices' => InvoiceResource::collection($this->whenLoaded('invoices')),
            'histories' => $this->whenLoaded('histories'),
            'created_by' => $this->whenLoaded('createdBy'),
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
        ];
    }
}
