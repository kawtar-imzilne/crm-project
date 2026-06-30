<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessGmailPushNotificationJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class GmailPushWebhookController extends Controller
{
    public function push(Request $request)
    {
        $verificationToken = config('services.google_cloud.verification_token');
        // Skip verification if no token configured (e.g. Pull mode)
        if (!$verificationToken) {
            $verificationToken = $requestToken;
        }
        $requestToken = $request->header('X-Google-Pubsub-Verification-Token');

        if ($verificationToken && $requestToken !== $verificationToken) {
            Log::warning('Gmail push: Invalid verification token');
            return response('Unauthorized', 401);
        }

        $body = $request->all();
        $message = $body['message'] ?? [];
        $data = $message['data'] ?? null;

        if (!$data) {
            return response('OK', 200);
        }

        try {
            $decoded = json_decode(base64_decode(strtr($data, ['-' => '+', '_' => '/'])), true);

            if (!$decoded || !isset($decoded['emailAddress'])) {
                return response('OK', 200);
            }

            $emailAddress = $decoded['emailAddress'];
            $historyId = $decoded['historyId'] ?? null;

            if ($historyId) {
                ProcessGmailPushNotificationJob::dispatch($emailAddress, $historyId);
            }
        } catch (\Exception $e) {
            Log::error('Gmail push processing error: ' . $e->getMessage());
        }

        return response('OK', 200);
    }

    public function verify(Request $request)
    {
        $token = $request->query('token');
        $challenge = $request->query('challenge');

        if ($token && $challenge) {
            $expected = config('services.google_cloud.verification_token');
            if ($token === $expected) {
                return response($challenge, 200, ['Content-Type' => 'text/plain']);
            }
        }

        return response('Verification failed', 403);
    }
}
