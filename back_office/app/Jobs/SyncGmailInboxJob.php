<?php

namespace App\Jobs;

use App\Models\UserGmailToken;
use App\Models\Email;
use App\Services\EmailService;
use App\Services\EmailNotificationService;
use App\Events\EmailReceived;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SyncGmailInboxJob implements ShouldQueue
{
    use Queueable;

    public function handle(): void
    {
        $tokens = UserGmailToken::with('user')->get();

        foreach ($tokens as $token) {
            if (!$token->user) continue;

            try {
                $this->syncForToken($token);
            } catch (\Exception $e) {
                Log::error("SyncGmailInboxJob failed for user {$token->user_id}: {$e->getMessage()}");
            }
        }
    }

    protected function syncForToken(UserGmailToken $token): void
    {
        $accessToken = $this->getValidAccessToken($token);
        if (!$accessToken) return;

        if ($token->gmail_history_id) {
            $this->syncViaHistory($token, $accessToken);
        } else {
            $this->syncViaQuery($token, $accessToken);
        }
    }

    protected function syncViaHistory(UserGmailToken $token, string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->get('https://gmail.googleapis.com/gmail/v1/users/me/history', [
                'startHistoryId' => $token->gmail_history_id,
                'historyTypes' => ['messageAdded'],
            ]);

        if (!$response->successful()) return;

        $data = $response->json();
        $histories = $data['history'] ?? [];

        foreach ($histories as $history) {
            $messagesAdded = $history['messagesAdded'] ?? [];
            foreach ($messagesAdded as $added) {
                $msg = $added['message'] ?? [];
                if (empty($msg['id'])) continue;
                $this->processMessage($msg['id'], $accessToken);
            }
        }

        $latestHistoryId = $data['historyId'] ?? null;
        if ($latestHistoryId) {
            $token->update(['gmail_history_id' => $latestHistoryId]);
        }
    }

    protected function syncViaQuery(UserGmailToken $token, string $accessToken): void
    {
        $response = Http::withToken($accessToken)
            ->get('https://gmail.googleapis.com/gmail/v1/users/me/messages', [
                'q' => 'in:inbox category:primary after:1d',
                'maxResults' => 50,
            ]);

        if (!$response->successful()) return;

        $messages = $response->json()['messages'] ?? [];

        foreach ($messages as $msg) {
            $this->processMessage($msg['id'], $accessToken);
        }
    }

    protected function processMessage(string $messageId, string $accessToken): void
    {
        $existing = Email::where('gmail_message_id', $messageId)->exists();
        if ($existing) return;

        $details = $this->getMessageDetails($messageId, $accessToken);
        if (!$details) return;

        $emailService = app(EmailService::class);
        $notificationService = app(EmailNotificationService::class);

        $email = $emailService->receiveEmail($details);
        $notificationService->notifyNewEmail($email);

        try {
            broadcast(new EmailReceived($email));
        } catch (\Exception $e) {
            Log::warning("SyncGmailInboxJob broadcast failed: {$e->getMessage()}");
        }
    }

    protected function getValidAccessToken(UserGmailToken $token): ?string
    {
        if ($token->isExpired()) {
            $refreshed = $this->refreshToken($token);
            if (!$refreshed) return null;
            $token = $token->fresh();
        }

        return $token->access_token;
    }

    protected function refreshToken(UserGmailToken $token): bool
    {
        if (!$token->refresh_token) return false;

        try {
            $response = Http::post('https://oauth2.googleapis.com/token', [
                'client_id' => config('services.gmail.client_id'),
                'client_secret' => config('services.gmail.client_secret'),
                'refresh_token' => $token->refresh_token,
                'grant_type' => 'refresh_token',
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $token->update([
                    'access_token' => $data['access_token'],
                    'token_expires_at' => now()->addSeconds($data['expires_in'] ?? 3600),
                ]);
                return true;
            }

            Log::error('SyncGmailInboxJob token refresh failed: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('SyncGmailInboxJob refresh exception: ' . $e->getMessage());
            return false;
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
