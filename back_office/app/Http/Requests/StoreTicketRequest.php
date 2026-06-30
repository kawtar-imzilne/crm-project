<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isAdmin = in_array($this->user()?->role, ['admin', 'sales'], true);

        return [
            'client_id' => ['required', 'exists:clients,id'],
            'client_email' => ['nullable', 'email', 'max:255'],
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category_id' => ['nullable', 'exists:ticket_categories,id'],
            'category' => ['nullable', 'string', 'max:255'],
            'source' => ['nullable', Rule::in(['website', 'api', 'email', 'phone', 'chat', 'manual'])],
            'priority' => ['required', Rule::in(['low', 'medium', 'high', 'urgent'])],
            'status' => ['nullable', Rule::in(['open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed'])],
            'assigned_agent_id' => [$isAdmin ? 'required' : 'nullable', Rule::exists('users', 'id')->where(fn ($q) => $q->whereIn('role', ['admin', 'sales', 'support']))],

            'assigned_to' => ['nullable', 'exists:users,id'],
            'due_at' => ['nullable', 'date'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['file', 'max:10240'],
        ];
    }
}
