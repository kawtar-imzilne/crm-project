<?php

namespace App\Http\Requests;

use App\Enums\SubscriptionStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id'     => ['sometimes', 'exists:clients,id'],
            'product_id'    => ['sometimes', 'exists:products,id'],
            'type'          => ['sometimes', Rule::in(['monthly', 'yearly'])],
            'billing_cycle' => ['sometimes', Rule::in(['monthly', 'yearly'])],
            'start_date'    => ['sometimes', 'date'],
            'status'        => ['sometimes', Rule::in(SubscriptionStatus::values())],
        ];
    }
}
