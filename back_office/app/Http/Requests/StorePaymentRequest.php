<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['required', 'string', 'max:50'],
            'payment_date' => ['required', 'date'],
            'status' => ['sometimes', 'string', 'in:pending,paid,failed,refunded'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'transaction_id' => ['nullable', 'string', 'max:255'],
        ];
    }
}
