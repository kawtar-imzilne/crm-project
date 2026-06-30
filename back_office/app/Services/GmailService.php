<?php

namespace App\Services;

use App\Models\Email;
use App\Models\User;
use App\Models\UserGmailToken;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GmailService
{
    protected string $clientId;
    protected string $clientSecret;
    protected string $redirectUri;

    public function __construct()
    {
        $this->clientId = config('services.gmail.client_id') ?? '';
        $this->clientSecret = config('services.gmail.client_secret') ?? '';
        $this->redirectUri = config('services.gmail.redirect_uri') ?? '';
    }

    public function send(Email $email, ?User $user = null): bool
    {
        try {
            $token = $this->getValidToken($user ?? $email->sentBy);
            if (!$token) {
                Log::error('GmailService: No valid token available for sending');
                return false;
            }

            $rawMessage = $this->buildRawMessage($email);
            $response = Http::withToken($token->access_token)
                ->post('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', [
                    'raw' => $rawMessage,
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $email->update([
                    'gmail_message_id' => $data['id'],
                    'gmail_thread_id' => $data['threadId'] ?? null,
                ]);
                return true;
            }

            if ($response->status() === 401) {
                $refreshed = $this->refreshToken($token);
                if ($refreshed) {
                    return $this->send($email, $user);
                }
            }

            Log::error('Gmail send failed: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('Gmail send exception: ' . $e->getMessage());
            return false;
        }
    }

    public function syncInbox(?User $user = null): array
    {
        $synced = [];

        try {
            $token = $this->getValidToken($user);
            if (!$token) return $synced;

            $accessToken = $token->access_token;
            $query = 'in:inbox category:primary after:1d';
            $response = Http::withToken($accessToken)
                ->get('https://gmail.googleapis.com/gmail/v1/users/me/messages', [
                    'q' => $query,
                    'maxResults' => 50,
                ]);

            if (!$response->successful()) {
                if ($response->status() === 401) {
                    $refreshed = $this->refreshToken($token);
                    if ($refreshed) {
                        return $this->syncInbox($user);
                    }
                }
                return $synced;
            }

            $messages = $response->json()['messages'] ?? [];

            foreach ($messages as $msg) {
                $existing = Email::where('gmail_message_id', $msg['id'])->exists();
                if ($existing) continue;

                $details = $this->getMessageDetails($msg['id'], $accessToken);
                if ($details) {
                    $synced[] = $details;
                }
            }
        } catch (\Exception $e) {
            Log::error('Gmail sync exception: ' . $e->getMessage());
        }

        return $synced;
    }

    public function syncAllUsers(): void
    {
        $tokens = UserGmailToken::with('user')->get();
        foreach ($tokens as $token) {
            try {
                $this->syncInbox($token->user);
            } catch (\Exception $e) {
                Log::error("Gmail sync failed for user {$token->user_id}: {$e->getMessage()}");
            }
        }
    }

    public function getValidToken(?User $user = null): ?UserGmailToken
    {
        if (!$user) {
            $user = auth()->user();
        }
        if (!$user) return null;

        $token = UserGmailToken::where('user_id', $user->id)->first();
        if (!$token) return null;

        if ($token->isExpired()) {
            $refreshed = $this->refreshToken($token);
            if (!$refreshed) return null;
        }

        return $token->fresh();
    }

    protected function refreshToken(UserGmailToken $token): bool
    {
        if (!$token->refresh_token) {
            Log::warning('GmailService: No refresh token available for user ' . $token->user_id);
            return false;
        }

        try {
            $response = Http::post('https://oauth2.googleapis.com/token', [
                'client_id' => $this->clientId,
                'client_secret' => $this->clientSecret,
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

            Log::error('Gmail token refresh failed: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('Gmail token refresh exception: ' . $e->getMessage());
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

    protected function buildRawMessage(Email $email): string
    {
        $attachments = is_array($email->attachments) ? $email->attachments : [];
        $hasAttachments = !empty($attachments);

        $altBoundary = uniqid('alt_', true);
        $mixBoundary = $hasAttachments ? uniqid('mix_', true) : null;

        $headers = [
            "From: {$email->sender_name} <{$email->sender_email}>",
            "To: {$email->receiver_name} <{$email->receiver_email}>",
            "Subject: {$email->subject}",
            'MIME-Version: 1.0',
        ];

        if ($hasAttachments) {
            $headers[] = "Content-Type: multipart/mixed; boundary=\"{$mixBoundary}\"";
        } else {
            $headers[] = "Content-Type: multipart/alternative; boundary=\"{$altBoundary}\"";
        }

        if ($email->gmail_thread_id) {
            $headers[] = "References: <{$email->gmail_thread_id}>";
            $headers[] = "In-Reply-To: <{$email->gmail_thread_id}>";
        }

        $bodyParts = [];

        if ($hasAttachments) {
            $bodyParts[] = "--{$mixBoundary}";
            $bodyParts[] = "Content-Type: multipart/alternative; boundary=\"{$altBoundary}\"";
            $bodyParts[] = "";
        }

        $bodyParts[] = "--{$altBoundary}";
        $bodyParts[] = "Content-Type: text/plain; charset=UTF-8";
        $bodyParts[] = "";
        $bodyParts[] = strip_tags($email->body);
        $bodyParts[] = "";

        $bodyParts[] = "--{$altBoundary}";
        $bodyParts[] = "Content-Type: text/html; charset=UTF-8";
        $bodyParts[] = "Content-Transfer-Encoding: base64";
        $bodyParts[] = "";
        $bodyParts[] = chunk_split(base64_encode($email->body));
        $bodyParts[] = "";

        $bodyParts[] = "--{$altBoundary}--";

        foreach ($attachments as $att) {
            $filePath = $att['path'] ?? null;
            if (!$filePath || !Storage::disk('public')->exists($filePath)) continue;

            $fileContent = Storage::disk('public')->get($filePath);
            $fileName = $att['name'] ?? basename($filePath);
            $mimeType = $att['mime'] ?? 'application/octet-stream';

            $bodyParts[] = "";
            $bodyParts[] = "--{$mixBoundary}";
            $bodyParts[] = "Content-Type: {$mimeType}; name=\"{$fileName}\"";
            $bodyParts[] = "Content-Disposition: attachment; filename=\"{$fileName}\"";
            $bodyParts[] = "Content-Transfer-Encoding: base64";
            $bodyParts[] = "";
            $bodyParts[] = chunk_split(base64_encode($fileContent));
        }

        if ($hasAttachments) {
            $bodyParts[] = "--{$mixBoundary}--";
        }

        $body = implode("\r\n", $bodyParts);
        $raw = implode("\r\n", $headers) . "\r\n\r\n" . $body;
        return rtrim(strtr(base64_encode($raw), ['+' => '-', '/' => '_']), '=');
    }
}
