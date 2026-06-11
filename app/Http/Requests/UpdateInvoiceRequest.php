<?php

namespace App\Http\Requests;

use App\Enums\InvoiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subscription_id'=> ['sometimes', 'nullable', 'exists:subscriptions,id'],
            'status'         => ['sometimes', Rule::in(InvoiceStatus::values())],
            'issued_date'    => ['sometimes', 'date'],
            'due_date'       => ['sometimes', 'date'],
            'amount'         => ['sometimes', 'numeric', 'min:0'],
        ];
    }
}
