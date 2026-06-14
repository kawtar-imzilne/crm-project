<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\PasswordResetService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class PasswordResetController extends Controller
{
    protected $service;

    public function __construct(PasswordResetService $service)
    {
        $this->service = $service;
    }

    public function forgot(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Invalid input'], 422);
        }

        $email = $request->input('email');

        $user = User::where('email', $email)->first();
        $type = null;

        try {
            $type = $this->service->createTokenForEmail($email);
        } catch (\Exception $e) {
            Log::error('Password reset error: ' . $e->getMessage());
        }

        $responseType = 'token';
        if ($type === 'code') {
            $responseType = 'code';
        } elseif ($type === 'request') {
            $responseType = 'request';
        }

        return response()->json([
            'message' => 'Si l\'adresse e-mail existe, un e-mail de réinitialisation a été envoyé.',
            'type' => $responseType,
        ], 200);
    }

    public function verifyCode(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'code' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Code invalide', 'errors' => $validator->errors()], 422);
        }

        $email = $request->input('email');
        $code = $request->input('code');

        $ok = $this->service->verifyCode($email, $code);

        if (! $ok) {
            return response()->json(['message' => 'Code invalide ou expiré'], 400);
        }

        return response()->json(['message' => 'Code vérifié avec succès'], 200);
    }

    public function reset(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Invalid input', 'errors' => $validator->errors()], 422);
        }

        $email = $request->input('email');
        $token = $request->input('token');
        $password = $request->input('password');

        $ok = $this->service->resetPassword($email, $token, $password);

        if (! $ok) {
            return response()->json(['message' => 'Token invalide ou expiré'], 400);
        }

        return response()->json(['message' => 'Mot de passe réinitialisé avec succès'], 200);
    }

    public function verifyCodeAndReset(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'code' => 'required|string|size:6',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Données invalides', 'errors' => $validator->errors()], 422);
        }

        $email = $request->input('email');
        $code = $request->input('code');
        $password = $request->input('password');

        $codeOk = $this->service->verifyCode($email, $code);

        if (! $codeOk) {
            return response()->json(['message' => 'Code invalide ou expiré'], 400);
        }

        $ok = $this->service->resetPassword($email, $code, $password);

        if (! $ok) {
            return response()->json(['message' => 'Erreur lors de la réinitialisation'], 500);
        }

        return response()->json(['message' => 'Mot de passe réinitialisé avec succès'], 200);
    }

    public function adminChangePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|integer|exists:users,id',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Invalid input', 'errors' => $validator->errors()], 422);
        }

        $userId = $request->input('user_id');
        $password = $request->input('password');

        $ok = $this->service->adminChangePassword($userId, $password);

        if (! $ok) {
            return response()->json(['message' => 'Erreur lors du changement de mot de passe'], 500);
        }

        return response()->json(['message' => 'Mot de passe changé avec succès. Un e-mail a été envoyé à l\'utilisateur.'], 200);
    }

    public function getRequests()
    {
        $requests = $this->service->getPasswordResetRequests();

        return response()->json($requests, 200);
    }
}
