<?php

namespace App\Jobs;

use App\Models\UserGmailToken;
use App\Models\Email;
use App\Models\Ticket;
use App\Services\EmailService;
use App\Services\EmailNotificationService;
use App\Events\EmailReceived;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ProcessGmailPushNotificationJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $emailAddress,
        public string $historyId,
    ) {
    }

    public function handle(EmailService $emailService, EmailNotificationService $notificationService): void
    {
        $token = UserGmailToken::where('gmail_email', $this->emailAddress)->first();
        if (!$token) {
            Log::warning("ProcessGmailPush: No token for {$this->emailAddress}");
            return;
        }

        $accessToken = $token->access_token;
        $startHistoryId = $token->gmail_history_id;

        if (!$startHistoryId) {
            $this->fetchRecentMessages($accessToken, $emailService, $notificationService, $token);
            return;
        }

        $response = Http::withToken($accessToken)
            ->get('https://gmail.googleapis.com/gmail/v1/users/me/history', [
                'startHistoryId' => $startHistoryId,
                'historyTypes' => ['messageAdded'],
            ]);

        if (!$response->successful()) {
            Log::error("ProcessGmailPush: Failed to fetch history: " . $response->body());
            return;
        }

        $data = $response->json();
        $histories = $data['history'] ?? [];

        foreach ($histories as $history) {
            $messagesAdded = $history['messagesAdded'] ?? [];
            foreach ($messagesAdded as $added) {
                $msg = $added['message'] ?? [];
                $messageId = $msg['id'] ?? null;
                if (!$messageId) continue;

                $existing = Email::where('gmail_message_id', $messageId)->exists();
                if ($existing) continue;

                $details = $this->getMessageDetails($messageId, $accessToken);
                if ($details) {
                    $email = $emailService->receiveEmail($details);
                    $notificationService->notifyNewEmail($email);
                    broadcast(new EmailReceived($email));
                }
            }
        }

        $token->update(['gmail_history_id' => $this->historyId]);
    }

    protected function fetchRecentMessages(
        string $accessToken,
        EmailService $emailService,
        EmailNotificationService $notificationService,
        UserGmailToken $token
    ): void {
        $response = Http::withToken($accessToken)
            ->get('https://gmail.googleapis.com/gmail/v1/users/me/messages', [
                'q' => 'in:inbox is:unread',
                'maxResults' => 20,
            ]);

        if (!$response->successful()) return;

        $messages = $response->json()['messages'] ?? [];

        foreach ($messages as $msg) {
            $existing = Email::where('gmail_message_id', $msg['id'])->exists();
            if ($existing) continue;

            $details = $this->getMessageDetails($msg['id'], $accessToken);
            if ($details) {
                $email = $emailService->receiveEmail($details);
                $notificationService->notifyNewEmail($email);
                broadcast(new EmailReceived($email));
            }
        }
    }

    protected function getMessageDetails(string $messageId, string $accessToken): ?array
    {
        $response = Http::withToken($accessToken)
            ->get("https://gmail.googleapis.com/gmail/v1/users/me/messages/{$messageId}", [
                'format' => 'full',
            ]);

        if (!$response->successful()) return null;

        $data = $response->json();
        $headers = $this->parseHeaders($data['payload']['headers'] ?? []);
        $body = $this->extractBody($data['payload']);

        return [
            'gmail_message_id' => $data['id'],
            'gmail_thread_id' => $data['threadId'] ?? null,
            'sender_email' => $headers['from_email'],
            'sender_name' => $headers['from_name'],
            'receiver_email' => $headers['to_email'],
            'subject' => $headers['subject'],
            'body' => $body['html'] ?: $body['text'],
            'attachments' => [],
            'headers' => $headers,
            'sent_at' => date('Y-m-d H:i:s', ($data['internalDate'] ?? 0) / 1000),
        ];
    }

    protected function parseHeaders(array $headers): array
    {
        $parsed = [
            'from' => '', 'from_name' => '', 'from_email' => '',
            'to' => '', 'to_name' => '', 'to_email' => '',
            'subject' => '', 'references' => '', 'message_id' => '',
        ];

        foreach ($headers as $h) {
            $name = strtolower($h['name']);
            $value = $h['value'] ?? '';

            switch ($name) {
                case 'from':
                    $parsed['from'] = $value;
                    if (preg_match('/^(.*)<(.+)>$/', $value, $m)) {
                        $parsed['from_name'] = trim($m[1]);
                        $parsed['from_email'] = trim($m[2]);
                    } else {
                        $parsed['from_email'] = trim($value);
                    }
                    break;
                case 'to':
                    $parsed['to'] = $value;
                    if (preg_match('/^(.*)<(.+)>$/', $value, $m)) {
                        $parsed['to_name'] = trim($m[1]);
                        $parsed['to_email'] = trim($m[2]);
                    } else {
                        $parsed['to_email'] = trim($value);
                    }
                    break;
                case 'subject':
                    $parsed['subject'] = $value;
                    break;
                case 'references':
                case 'in-reply-to':
                    $parsed['references'] = ($parsed['references'] ?? '') . ' ' . $value;
                    break;
                case 'message-id':
                    $parsed['message_id'] = $value;
                    break;
            }
        }

        return $parsed;
    }

    protected function extractBody(array $payload): array
    {
        $text = '';
        $html = '';

        if (isset($payload['parts'])) {
            foreach ($payload['parts'] as $part) {
                $mime = $part['mimeType'] ?? '';
                if ($mime === 'text/plain' && isset($part['body']['data'])) {
                    $text = base64_decode(strtr($part['body']['data'], ['-' => '+', '_' => '/']));
                }
                if ($mime === 'text/html' && isset($part['body']['data'])) {
                    $html = base64_decode(strtr($part['body']['data'], ['-' => '+', '_' => '/']));
                }
                if (isset($part['parts'])) {
                    $nested = $this->extractBody($part);
                    $text = $text ?: $nested['text'];
                    $html = $html ?: $nested['html'];
                }
            }
        } elseif (isset($payload['body']['data'])) {
            $decoded = base64_decode(strtr($payload['body']['data'], ['-' => '+', '_' => '/']));
            $mime = $payload['mimeType'] ?? '';
            if ($mime === 'text/html') $html = $decoded;
            else $text = $decoded;
        }

        return ['text' => $text, 'html' => $html ?: $text];
    }
}
