<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['admin', 'sales', 'support'], true);
    }

    public function view(User $user, Ticket $ticket): bool
    {
        if (in_array($user->role, ['admin', 'sales'], true)) {
            return true;
        }

        return $user->role === 'support' && ($ticket->assigned_agent_id === $user->id || $ticket->created_by === $user->id);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'sales', 'support'], true);
    }

    public function update(User $user, Ticket $ticket): bool
    {
        return in_array($user->role, ['admin', 'sales'], true) || ($user->role === 'support' && ($ticket->assigned_agent_id === $user->id || $ticket->created_by === $user->id));
    }

    public function reply(User $user, Ticket $ticket): bool
    {
        return $this->update($user, $ticket) && ! in_array($ticket->status, ['closed'], true);
    }

    public function note(User $user, Ticket $ticket): bool
    {
        return $this->update($user, $ticket);
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return in_array($user->role, ['admin', 'sales'], true);
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return in_array($user->role, ['admin', 'sales'], true);
    }
}
