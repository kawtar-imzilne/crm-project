<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserGmailToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GmailAuthController extends Controller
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

    public function redirect()
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $state = $user->id . '|' . bin2hex(random_bytes(16));

        cache()->put("gmail_oauth_state_{$user->id}", $state, now()->addMinutes(10));

        $params = http_build_query([
            'client_id' => $this->clientId,
            'redirect_uri' => $this->redirectUri,
            'response_type' => 'code',
            'scope' => 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
            'access_type' => 'offline',
            'state' => $state,
            'prompt' => 'consent',
        ]);

        return response()->json([
            'url' => 'https://accounts.google.com/o/oauth2/v2/auth?' . $params,
        ]);
    }

    public function callbackUrl(Request $request)
    {
        $code = $request->query('code');
        $state = $request->query('state');
        $error = $request->query('error');

        if ($error) {
            return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=' . urlencode($error));
        }

        if (!$code || !$state) {
            return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=missing_params');
        }

        $parts = explode('|', $state);
        $userId = $parts[0] ?? null;
        $cachedState = $userId ? cache()->get("gmail_oauth_state_{$userId}") : null;

        if (!$cachedState || $cachedState !== $state) {
            return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=invalid_state');
        }

        cache()->forget("gmail_oauth_state_{$userId}");

        try {
            $response = Http::post('https://oauth2.googleapis.com/token', [
                'client_id' => $this->clientId,
                'client_secret' => $this->clientSecret,
                'code' => $code,
                'grant_type' => 'authorization_code',
                'redirect_uri' => $this->redirectUri,
            ]);

            if (!$response->successful()) {
                Log::error('Gmail OAuth token exchange failed: ' . $response->body());
                return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=token_exchange');
            }

            $data = $response->json();
            $user = \App\Models\User::find($userId);
            if (!$user) {
                return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=user_not_found');
            }

            $expiresAt = now()->addSeconds($data['expires_in']);

            $tokenInfo = $this->getTokenInfo($data['access_token']);
            $gmailEmail = $tokenInfo['email'] ?? $user->email;

            UserGmailToken::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'access_token' => $data['access_token'],
                    'refresh_token' => $data['refresh_token'] ?? null,
                    'token_expires_at' => $expiresAt,
                    'gmail_email' => $gmailEmail,
                ]
            );

            \App\Jobs\WatchGmailJob::dispatch($user);

            return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=success&email=' . urlencode($gmailEmail));
        } catch (\Exception $e) {
            Log::error('Gmail OAuth callback exception: ' . $e->getMessage());
            return redirect()->to(config('app.frontend_url') . '/gmail-callback?status=error&reason=exception');
        }
    }

    public function disconnect()
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        UserGmailToken::where('user_id', $user->id)->delete();

        return response()->json(['message' => 'Gmail account disconnected']);
    }

    public function status()
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json(['connected' => false, 'email' => null, 'expired' => false]);
        }

        $token = UserGmailToken::where('user_id', $user->id)->first();

        if (!$token) {
            return response()->json([
                'connected' => false,
                'email' => null,
                'expired' => false,
            ]);
        }

        return response()->json([
            'connected' => true,
            'email' => $token->gmail_email,
            'expired' => $token->isExpired(),
        ]);
    }

    protected function getTokenInfo(string $accessToken): array
    {
        try {
            $response = Http::get('https://www.googleapis.com/oauth2/v2/userinfo', [
                'access_token' => $accessToken,
            ]);

            if ($response->successful()) {
                return $response->json();
            }
        } catch (\Exception $e) {
            Log::warning('Failed to get token info: ' . $e->getMessage());
        }

        return [];
    }
}
