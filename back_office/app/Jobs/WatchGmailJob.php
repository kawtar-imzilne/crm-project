<?php

namespace App\Jobs;

use App\Models\UserGmailToken;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WatchGmailJob implements ShouldQueue
{
    use Queueable;

    public function __construct(public User $user)
    {
    }

    public function handle(): void
    {
        $token = UserGmailToken::where('user_id', $this->user->id)->first();
        if (!$token) {
            Log::warning("WatchGmailJob: No token for user {$this->user->id}");
            return;
        }

        $topicName = config('services.google_cloud.pubsub_topic');
        if (!$topicName) {
            Log::warning('WatchGmailJob: No Pub/Sub topic configured');
            return;
        }

        $accessToken = $token->access_token;

        $response = Http::withToken($accessToken)
            ->post('https://gmail.googleapis.com/gmail/v1/users/me/watch', [
                'topicName' => $topicName,
                'labelIds' => ['INBOX'],
                'labelFilterAction' => 'include',
            ]);

        if ($response->successful()) {
            $data = $response->json();
            $token->update([
                'gmail_history_id' => $data['historyId'] ?? null,
            ]);
            Log::info("Gmail Watch enabled for user {$this->user->id}, historyId: " . ($data['historyId'] ?? 'none'));
        } else {
            Log::error("WatchGmailJob failed for user {$this->user->id}: " . $response->body());

            if ($response->status() === 401) {
                $refreshed = $this->refreshToken($token);
                if ($refreshed) {
                    $this->handle();
                }
            }
        }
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
        } catch (\Exception $e) {
            Log::error('Token refresh failed in WatchGmailJob: ' . $e->getMessage());
        }

        return false;
    }
}
