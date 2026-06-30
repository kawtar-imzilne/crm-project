<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PubSubService
{
    protected ?array $credentials = null;
    protected ?string $accessToken = null;
    protected ?int $tokenExpiresAt = null;

    public function __construct()
    {
        $path = config('services.google_cloud.application_credentials');
        if ($path) {
            $fullPath = $path;
            if (!file_exists($fullPath)) {
                $fullPath = storage_path($path);
            }
            if (file_exists($fullPath)) {
                $this->credentials = json_decode(file_get_contents($fullPath), true);
            }
        }
    }

    public function isConfigured(): bool
    {
        return $this->credentials !== null && config('services.google_cloud.pubsub_subscription') !== null;
    }

    public function pull(): array
    {
        if (!$this->isConfigured()) {
            return [];
        }

        $token = $this->getAccessToken();
        if (!$token) return [];

        $subscription = config('services.google_cloud.pubsub_subscription');

        $response = Http::withToken($token)
            ->post("https://pubsub.googleapis.com/v1/{$subscription}:pull", [
                'maxMessages' => 10,
                'returnImmediately' => true,
            ]);

        if (!$response->successful()) {
            Log::error('PubSub pull failed: ' . $response->body());
            return [];
        }

        $data = $response->json();
        $receivedMessages = $data['receivedMessages'] ?? [];

        $results = [];
        $ackIds = [];

        foreach ($receivedMessages as $msg) {
            $ackIds[] = $msg['ackId'];
            $message = $msg['message'] ?? [];
            $payload = $message['data'] ?? null;

            if ($payload) {
                $decoded = json_decode(base64_decode(strtr($payload, ['-' => '+', '_' => '/'])), true);
                if ($decoded) {
                    $results[] = $decoded;
                }
            }
        }

        if (!empty($ackIds)) {
            $this->acknowledge($ackIds);
        }

        return $results;
    }

    protected function acknowledge(array $ackIds): void
    {
        $token = $this->getAccessToken();
        if (!$token) return;

        $subscription = config('services.google_cloud.pubsub_subscription');

        Http::withToken($token)
            ->post("https://pubsub.googleapis.com/v1/{$subscription}:acknowledge", [
                'ackIds' => $ackIds,
            ]);
    }

    protected function getAccessToken(): ?string
    {
        if ($this->accessToken && $this->tokenExpiresAt && now()->timestamp < $this->tokenExpiresAt) {
            return $this->accessToken;
        }

        if (!$this->credentials) return null;

        try {
            $now = now()->timestamp;
            $jwt = $this->createJwt($this->credentials, $now);

            $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $this->accessToken = $data['access_token'];
                $this->tokenExpiresAt = $now + ($data['expires_in'] ?? 3600);
                return $this->accessToken;
            }

            Log::error('PubSub service account auth failed: ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('PubSub auth exception: ' . $e->getMessage());
            return null;
        }
    }

    protected function createJwt(array $creds, int $now): string
    {
        $header = $this->base64UrlEncode(json_encode(['alg' => 'RS256', 'typ' => 'JWT', 'kid' => $creds['private_key_id']]));
        $payload = $this->base64UrlEncode(json_encode([
            'iss' => $creds['client_email'],
            'sub' => $creds['client_email'],
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now,
            'scope' => 'https://www.googleapis.com/auth/pubsub',
        ]));

        $signature = '';
        openssl_sign("{$header}.{$payload}", $signature, $creds['private_key'], 'sha256WithRSAEncryption');

        return "{$header}.{$payload}." . $this->base64UrlEncode($signature);
    }

    protected function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), ['+' => '-', '/' => '_']), '=');
    }
}
