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
            'plan_id'       => ['sometimes', 'nullable', 'exists:subscription_plans,id'],
            'plan_name'     => ['sometimes', 'nullable', 'string', 'max:255'],
            'type'          => ['sometimes', Rule::in(['monthly', 'yearly'])],
            'billing_cycle' => ['sometimes', Rule::in(['monthly', 'yearly'])],
            'start_date'    => ['sometimes', 'date'],
            'source'        => ['sometimes', 'string', 'in:admin,demo_request,manual'],
            'origin'        => ['sometimes', 'string', 'in:admin,demo_request,manual'],
            'auto_renew'    => ['sometimes', 'boolean'],
            'currency'      => ['sometimes', 'nullable', 'string', 'max:10'],
            'status'        => ['sometimes', Rule::in(SubscriptionStatus::values())],
            'payment_status' => ['sometimes', 'string', 'max:50'],
            'payment_method' => ['sometimes', 'nullable', 'string', 'max:255'],
            'discount'      => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'tax'           => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'total_amount'  => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'notes'         => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }
}
