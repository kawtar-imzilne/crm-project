<?php

namespace App\Services;

use App\Models\Conversation;
use Barryvdh\DomPDF\Facade\Pdf;

class ConversationPdfService
{
    public function generatePdf(Conversation $conversation, $user)
    {
        $conversation->load([
            'activeParticipants',
            'messages' => fn($q) => $q->orderBy('created_at', 'asc'),
            'messages.sender',
            'messages.attachments',
        ]);

        $isGroup = $conversation->isGroup();
        $name = $isGroup
            ? ($conversation->name ?? 'Groupe')
            : ($conversation->activeParticipants->firstWhere('id', '!=', $user->id)?->name ?? 'Utilisateur');

        $participantNames = $conversation->activeParticipants->pluck('name')->implode(', ');

        $roleLabel = fn($role) => match ($role) {
            'super_admin', 'admin' => 'Admin',
            'agent' => 'Agent',
            'manager' => 'Manager',
            'user', 'client' => 'Client',
            default => ucfirst($role ?? ''),
        };

        $initials = fn($name) => $name
            ? collect(explode(' ', $name))->map(fn($w) => strtoupper($w[0] ?? ''))->take(2)->join('')
            : '?';

        $messages = [];
        foreach ($conversation->messages as $msg) {
            $isAdmin = $msg->sender_id === $user->id
                || in_array($msg->sender->role ?? '', ['super_admin', 'admin', 'agent', 'manager']);

            $messages[] = [
                'isAdmin' => $isAdmin,
                'senderName' => $msg->sender->name ?? 'Utilisateur',
                'senderRole' => $roleLabel($msg->sender->role ?? ''),
                'initials' => $initials($msg->sender->name ?? ''),
                'time' => $msg->created_at?->format('d/m/Y H:i') ?? '',
                'message' => $msg->message ?? '',
                'attachments' => $msg->attachments->map(fn($a) => ['file_name' => $a->file_name])->toArray(),
            ];
        }

        $pdf = Pdf::loadView('pdf.conversation', [
            'conversationName' => $name,
            'participantNames' => $participantNames,
            'conversationDate' => $conversation->created_at?->format('d/m/Y') ?? 'N/A',
            'messageCount' => $conversation->messages->count(),
            'exportedAt' => now()->format('d/m/Y H:i'),
            'messages' => $messages,
        ]);

        return $pdf;
    }
}
