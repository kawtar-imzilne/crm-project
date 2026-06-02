<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\VerifyEmailMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class EmailVerificationController extends Controller
{
    public function verify(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
        ]);

        $user = User::where('email', $request->email)
            ->where('verification_token', $request->token)
            ->first();

        if (!$user) {
            return response()->json(['message' => 'Token de vérification invalide.'], 400);
        }

        $user->email_verified_at = now();
        $user->verification_token = null;
        $user->save();

        return response()->json(['message' => 'Email confirmé avec succès.'], 200);
    }

    public function resend(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Si cet email existe, un lien de vérification a été envoyé.'], 200);
        }

        if ($user->email_verified_at) {
            return response()->json(['message' => 'Cet email est déjà vérifié.'], 200);
        }

        $user->verification_token = Str::random(64);
        $user->save();

        Mail::to($user->email)->send(new VerifyEmailMail($user, $user->verification_token));

        return response()->json(['message' => 'Un nouveau lien de vérification a été envoyé.'], 200);
    }
}
