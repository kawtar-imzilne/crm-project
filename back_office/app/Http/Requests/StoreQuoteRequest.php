<?php

namespace App\Http\Requests;

use App\Enums\QuoteStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id'      => ['required', 'exists:clients,id'],
            'status'         => ['sometimes', 'nullable', Rule::in(QuoteStatus::values())],
            'issue_date'     => ['sometimes', 'nullable', 'date'],
            'validity_date'  => ['sometimes', 'nullable', 'date'],
            'expiry_date'    => ['sometimes', 'nullable', 'date'],
            'currency'       => ['sometimes', 'nullable', 'string', 'max:3'],
            'discount'       => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'tax'            => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'notes'          => ['sometimes', 'nullable', 'string'],
            'terms'          => ['sometimes', 'nullable', 'string'],
            'items'          => ['sometimes', 'array', 'min:1'],
            'items.*.product_id'  => ['required', 'exists:products,id'],
            'items.*.quantity'    => ['required', 'integer', 'min:1'],
            'items.*.unit_price'  => ['required', 'numeric', 'min:0'],
            'items.*.discount'    => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'items.*.tax_rate'    => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
        ];
    }
}
