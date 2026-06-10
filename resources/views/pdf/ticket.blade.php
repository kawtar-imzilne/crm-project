<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Ticket {{ $ticket->ticket_number }}</title>
    <style>
        @page { margin: 20mm 15mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #1f2937; line-height: 1.5; }
        .header { text-align: center; padding-bottom: 16px; border-bottom: 3px solid #2563eb; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 20px; color: #2563eb; }
        .header .subtitle { font-size: 12px; color: #64748b; margin-top: 4px; }
        .section { margin-bottom: 20px; }
        .section h2 { font-size: 13px; color: #2563eb; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 0.05em; }
        table.info { width: 100%; border-collapse: collapse; }
        table.info td { padding: 4px 8px; font-size: 11px; }
        table.info td.label { font-weight: 600; color: #64748b; width: 140px; }
        table.info td.value { color: #0f172a; }
        .badge { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 10px; font-weight: 600; }
        .badge-open { background: #dbeafe; color: #1d4ed8; }
        .badge-in_progress { background: #fef3c7; color: #b45309; }
        .badge-resolved { background: #d1fae5; color: #065f46; }
        .badge-closed { background: #f1f5f9; color: #475569; }
        .badge-waiting_for_customer { background: #fef3c7; color: #b45309; }
        .message { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 14px; margin-bottom: 10px; page-break-inside: avoid; }
        .message .meta { font-size: 10px; color: #94a3b8; margin-bottom: 4px; }
        .message .meta strong { color: #0f172a; }
        .message .body { margin: 0; white-space: pre-wrap; font-size: 11px; }
        .message.customer { border-left: 3px solid #2563eb; }
        .message.agent { border-left: 3px solid #10b981; }
        .message.internal { border-left: 3px solid #f59e0b; background: #fffbeb; }
        .attachment-item { padding: 4px 0; font-size: 10px; color: #475569; }
        .timeline-item { padding: 4px 0; font-size: 10px; border-bottom: 1px dashed #e2e8f0; }
        .timeline-item:last-child { border-bottom: none; }
        .timeline-item .t-date { color: #94a3b8; font-size: 9px; }
        .footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 9px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Ticket {{ $ticket->ticket_number }}</h1>
        <div class="subtitle">{{ $ticket->subject }}</div>
    </div>

    <div class="section">
        <h2>Informations du ticket</h2>
        <table class="info">
            <tr><td class="label">Statut</td><td class="value"><span class="badge badge-{{ $ticket->status }}">{{ $ticket->status_label }}</span></td></tr>
            <tr><td class="label">Priorité</td><td class="value">{{ $ticket->priority_label }}</td></tr>
            <tr><td class="label">Catégorie</td><td class="value">{{ $ticket->category_label }}</td></tr>
            <tr><td class="label">Client</td><td class="value">{{ $ticket->client?->name ?? 'N/A' }}</td></tr>
            <tr><td class="label">Email client</td><td class="value">{{ $ticket->client?->contact_email ?? 'N/A' }}</td></tr>
            <tr><td class="label">Agent assigné</td><td class="value">{{ $ticket->assignedAgent?->name ?? 'Non assigné' }}</td></tr>
            <tr><td class="label">Créé par</td><td class="value">{{ $ticket->creator?->name ?? 'N/A' }}</td></tr>
            <tr><td class="label">Date de création</td><td class="value">{{ $ticket->created_at?->format('d/m/Y H:i') ?? 'N/A' }}</td></tr>
            <tr><td class="label">Dernière mise à jour</td><td class="value">{{ $ticket->updated_at?->format('d/m/Y H:i') ?? 'N/A' }}</td></tr>
        </table>
    </div>

    <div class="section">
        <h2>Historique des messages ({{ $ticket->messages->count() }})</h2>
        @forelse($ticket->messages as $message)
            <div class="message {{ $message->direction === 'inbound' ? 'customer' : ($message->is_internal ? 'internal' : 'agent') }}">
                <div class="meta">
                    <strong>{{ $message->sender_name ?? 'Système' }}</strong>
                    &mdash; {{ $message->created_at->format('d/m/Y H:i') }}
                    @if($message->is_internal)
                        <span style="color:#f59e0b;">[Note interne]</span>
                    @elseif($message->direction === 'inbound')
                        <span style="color:#2563eb;">[Client]</span>
                    @else
                        <span style="color:#10b981;">[Agent]</span>
                    @endif
                </div>
                <div class="body">{{ $message->message }}</div>
                @if($message->attachments->isNotEmpty())
                    <div style="margin-top:6px; font-size:10px; color:#64748b;">
                        @foreach($message->attachments as $att)
                            <div>📎 {{ $att->original_name }} ({{ round($att->size / 1024) }} KB)</div>
                        @endforeach
                    </div>
                @endif
            </div>
        @empty
            <p style="color:#94a3b8; font-style:italic;">Aucun message.</p>
        @endforelse
    </div>

    @if($attachments->isNotEmpty())
    <div class="section">
        <h2>Pièces jointes ({{ $attachments->count() }})</h2>
        @foreach($attachments as $attachment)
            <div class="attachment-item">
                📎 {{ $attachment->original_name }}
                <span style="color:#94a3b8;">({{ round($attachment->size / 1024) }} KB, {{ $attachment->mime_type ?? 'inconnu' }})</span>
                @if($attachmentUrls[$attachment->id] ?? null)
                    <span style="color:#2563eb;"> &mdash; {{ $attachmentUrls[$attachment->id] }}</span>
                @endif
            </div>
        @endforeach
    </div>
    @endif

    <div class="section">
        <h2>Activité ({{ $ticket->histories->count() }})</h2>
        @forelse($ticket->histories as $history)
            <div class="timeline-item">
                <div class="t-date">{{ $history->created_at->format('d/m/Y H:i') }}</div>
                <strong>{{ $history->title }}</strong>
                @if($history->description)
                    <span style="color:#64748b;">&mdash; {{ $history->description }}</span>
                @endif
                @if($history->actor)
                    <span style="color:#94a3b8;">par {{ $history->actor->name }}</span>
                @endif
            </div>
        @empty
            <p style="color:#94a3b8; font-style:italic;">Aucune activité enregistrée.</p>
        @endforelse
    </div>

    <div class="footer">
        Généré le {{ now()->format('d/m/Y à H:i') }} &mdash; {{ config('app.name') }}
    </div>
</body>
</html>
