<?php

namespace App\Http\Requests;

use App\Enums\SubscriptionStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id'         => ['nullable', 'exists:clients,id'],
            'product_id'        => ['required', 'exists:products,id'],
            'plan_id'           => ['nullable', 'exists:subscription_plans,id'],
            'plan_name'         => ['nullable', 'string', 'max:255'],
            'type'              => ['required', Rule::in(['monthly', 'yearly'])],
            'billing_cycle'     => ['sometimes', Rule::in(['monthly', 'yearly'])],
            'start_date'        => ['required', 'date'],
            'source'            => ['sometimes', 'string', 'in:admin,demo_request,manual'],
            'origin'            => ['sometimes', 'string', 'in:admin,demo_request,manual'],
            'auto_renew'        => ['sometimes', 'boolean'],
            'currency'          => ['nullable', 'string', 'max:10'],
            'status'            => ['sometimes', Rule::in(SubscriptionStatus::values())],
            'payment_status'    => ['sometimes', 'string', 'max:50'],
            'payment_method'    => ['nullable', 'string', 'max:255'],
            'discount'          => ['nullable', 'numeric', 'min:0'],
            'tax'               => ['nullable', 'numeric', 'min:0'],
            'total_amount'      => ['nullable', 'numeric', 'min:0'],
            'notes'             => ['nullable', 'string', 'max:5000'],
            'items'             => ['sometimes', 'array'],
            'items.*.product_id' => ['required_with:items', 'exists:products,id'],
            'items.*.quantity'   => ['required_with:items', 'integer', 'min:1'],
            'items.*.unit_price' => ['required_with:items', 'numeric', 'min:0'],
            'new_client_name'    => ['nullable', 'string', 'max:255'],
            'new_client_company' => ['nullable', 'string', 'max:255'],
            'new_client_email'   => ['nullable', 'email', 'max:255'],
            'new_client_phone'   => ['nullable', 'string', 'max:30'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $hasClientId = $this->filled('client_id');
            $hasNewClient = $this->filled('new_client_name') || $this->filled('new_client_company');

            if (!$hasClientId && !$hasNewClient) {
                $validator->errors()->add('client_id', 'Either select a customer or provide new customer details.');
            }
        });
    }

    protected function prepareForValidation()
    {
        if ($this->has('billing_cycle')) {
            $this->merge(['type' => $this->billing_cycle]);
        }
    }
}
