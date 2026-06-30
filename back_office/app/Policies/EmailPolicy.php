<?php

namespace App\Policies;

use App\Models\Email;
use App\Models\User;

class EmailPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['admin', 'support', 'sales']);
    }

    public function view(User $user, Email $email): bool
    {
        if ($user->role === 'admin') return true;

        if ($user->role === 'support') {
            return $email->ticket && (
                $email->ticket->assigned_agent_id === $user->id ||
                $email->ticket->created_by === $user->id
            );
        }

        if ($user->role === 'sales') {
            return $email->ticket && $email->ticket->created_by === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'support']);
    }

    public function update(User $user, Email $email): bool
    {
        if ($user->role === 'admin') return true;

        return $email->ticket && $email->ticket->assigned_agent_id === $user->id;
    }

    public function sync(User $user): bool
    {
        return $user->role === 'admin';
    }
}
