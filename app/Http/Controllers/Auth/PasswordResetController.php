<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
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

        try {
            $this->service->createTokenForEmail($email);
        } catch (\Exception $e) {
            Log::error('Password reset error: ' . $e->getMessage());
            // Do not expose error details to client
        }

        return response()->json(['message' => 'Si l\'adresse e-mail existe, un e-mail de réinitialisation a été envoyé.'], 200);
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
}
