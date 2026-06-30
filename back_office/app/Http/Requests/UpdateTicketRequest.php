<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isAdmin = in_array($this->user()?->role, ['admin', 'sales'], true);

        return [
            'client_id' => ['sometimes', 'exists:clients,id'],
            'client_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'subject' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'category_id' => ['sometimes', 'nullable', 'exists:ticket_categories,id'],
            'category' => ['sometimes', 'nullable', 'string', 'max:255'],
            'source' => ['sometimes', 'nullable', Rule::in(['website', 'api', 'email', 'phone', 'chat', 'manual'])],
            'status' => ['sometimes', Rule::in(['open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed'])],
            'priority' => ['sometimes', Rule::in(['low', 'medium', 'high', 'urgent'])],
            'assigned_agent_id' => [$isAdmin ? 'sometimes' : 'prohibited', 'nullable', Rule::exists('users', 'id')->where(fn ($q) => $q->whereIn('role', ['admin', 'sales', 'support']))],

            'assigned_to' => ['sometimes', 'nullable', 'exists:users,id'],
            'due_at' => ['sometimes', 'nullable', 'date'],
            'solution' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
