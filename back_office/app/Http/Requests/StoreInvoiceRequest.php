<?php

namespace App\Http\Requests;

use App\Enums\InvoiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id'      => ['required', 'exists:clients,id'],
            'subscription_id'=> ['sometimes', 'nullable', 'exists:subscriptions,id'],
            'currency'       => ['sometimes', 'string', 'in:MAD,EUR,USD'],
            'status'         => ['required', Rule::in(InvoiceStatus::values())],
            'issued_date'    => ['required', 'date'],
            'due_date'       => ['required', 'date', 'after_or_equal:issued_date'],
            'items'          => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity'   => ['required', 'integer', 'min:1'],
            'items.*.price'      => ['required', 'numeric', 'min:0'],
        ];
    }
}
