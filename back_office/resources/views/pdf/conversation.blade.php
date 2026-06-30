<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Export de conversation</title>
    <style>
        @page { margin: 15mm; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10px;
            color: #0f172a;
            margin: 0;
            padding: 0;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
            background: #1B2A6B;
        }
        .header-left {
            padding: 10px 14px;
            text-align: left;
        }
        .header-right {
            padding: 10px 14px;
            text-align: right;
        }
        .header-title {
            font-size: 16px;
            font-weight: 700;
            color: #ffffff;
        }
        .header-subtitle {
            font-size: 9px;
            color: rgba(255,255,255,0.85);
        }
        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin: 14px 0;
        }
        .info-table td {
            padding: 5px 10px;
            font-size: 9px;
            border: 1px solid #dde3ee;
            background: #EEF1FA;
        }
        .info-key {
            color: #64748b;
            width: 110px;
        }
        .info-val {
            color: #0f172a;
            font-weight: 600;
        }
        .section-divider {
            border: none;
            border-top: 2.5px solid #1B2A6B;
            margin: 8px 0 4px;
        }
        .section-title {
            font-size: 9px;
            font-weight: 700;
            color: #1B2A6B;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 10px;
        }
        .msg-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 6px;
        }
        .msg-table td {
            vertical-align: top;
            padding: 0;
        }
        .avatar-cell {
            width: 30px;
            padding-top: 2px;
        }
        .avatar {
            width: 24px;
            height: 24px;
            text-align: center;
            vertical-align: middle;
            font-size: 9px;
            font-weight: 700;
            color: #ffffff;
            line-height: 24px;
        }
        .avatar-admin { background: #6366F1; }
        .avatar-user { background: #F97316; }
        .bubble {
            border-radius: 6px;
            padding: 6px 10px;
            border: 1px solid #dde3ee;
        }
        .bubble-admin { background: #EEF1FA; }
        .bubble-user { background: #F8FAFC; }
        .sender-name {
            font-size: 10px;
            font-weight: 700;
        }
        .sender-name-admin { color: #6366F1; }
        .sender-name-user { color: #F97316; }
        .sender-role {
            font-size: 8px;
            color: #64748b;
            font-weight: 400;
        }
        .msg-time {
            font-size: 8px;
            color: #94a3b8;
            font-weight: 400;
        }
        .msg-text {
            font-size: 10px;
            color: #0f172a;
            margin-top: 3px;
            line-height: 1.5;
        }
        .attachment-line {
            font-size: 9px;
            color: #6366F1;
            margin-top: 3px;
        }
        .footer {
            margin-top: 14px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
        }
        .footer-text {
            font-size: 8px;
            color: #94a3b8;
        }
    </style>
</head>
<body>

    <table class="header-table">
        <tr>
            <td class="header-left">
                <div class="header-title">LUXPURE CRM</div>
            </td>
            <td class="header-right">
                <div class="header-subtitle">Export de conversation</div>
            </td>
        </tr>
    </table>

    <table class="info-table">
        <tr>
            <td class="info-key">Entre</td>
            <td class="info-val">{{ $participantNames }}</td>
        </tr>
        <tr>
            <td class="info-key">Date</td>
            <td class="info-val">{{ $conversationDate }}</td>
        </tr>
        <tr>
            <td class="info-key">Messages</td>
            <td class="info-val">{{ $messageCount }}</td>
        </tr>
        <tr>
            <td class="info-key">Exporté le</td>
            <td class="info-val">{{ $exportedAt }}</td>
        </tr>
    </table>

    <hr class="section-divider">
    <div class="section-title">Messages</div>

    @forelse($messages as $msg)
        <table class="msg-table">
            <tr>
                @if($msg['isAdmin'])
                    <td class="avatar-cell">
                        <div class="avatar avatar-admin">{{ $msg['initials'] }}</div>
                    </td>
                    <td style="padding-left: 6px;">
                        <div class="bubble bubble-admin">
                            <span class="sender-name sender-name-admin">{{ $msg['senderName'] }}</span>
                            <span class="sender-role"> · {{ $msg['senderRole'] }}</span>
                            <span class="msg-time"> · {{ $msg['time'] }}</span>
                            @if($msg['message'])
                                <div class="msg-text">{{ $msg['message'] }}</div>
                            @endif
                            @foreach($msg['attachments'] as $att)
                                <div class="attachment-line">📎 {{ $att['file_name'] }}</div>
                            @endforeach
                        </div>
                    </td>
                @else
                    <td style="padding-right: 6px;">
                        <div class="bubble bubble-user">
                            <span class="sender-name sender-name-user">{{ $msg['senderName'] }}</span>
                            <span class="sender-role"> · {{ $msg['senderRole'] }}</span>
                            <span class="msg-time"> · {{ $msg['time'] }}</span>
                            @if($msg['message'])
                                <div class="msg-text">{{ $msg['message'] }}</div>
                            @endif
                            @foreach($msg['attachments'] as $att)
                                <div class="attachment-line">📎 {{ $att['file_name'] }}</div>
                            @endforeach
                        </div>
                    </td>
                    <td class="avatar-cell">
                        <div class="avatar avatar-user">{{ $msg['initials'] }}</div>
                    </td>
                @endif
            </tr>
        </table>
    @empty
        <p style="text-align:center;color:#94a3b8;font-size:10px;padding:20px 0;">Aucun message</p>
    @endforelse

    <div class="footer">
        <div class="footer-text">Document généré automatiquement par Luxpure CRM · Confidentiel</div>
    </div>

</body>
</html>
