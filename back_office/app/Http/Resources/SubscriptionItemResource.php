<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionItemResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'subscription_id' => $this->subscription_id,
            'product_id' => $this->product_id,
            'quantity' => $this->quantity,
            'unit_price' => $this->unit_price,
            'discount' => $this->discount,
            'tax_rate' => $this->tax_rate,
            'total_price' => $this->total_price,
            'product_snapshot' => $this->product_snapshot,
            'metadata' => $this->metadata,
            'product' => new ProductResource($this->whenLoaded('product')),
            'subtotal' => $this->subtotal,
            'subtotal_after_discount' => $this->subtotal_after_discount,
            'computed_tax' => $this->computed_tax,
        ];
    }
}
