<?php
namespace App\Http\Controllers;

use App\Mail\VerifyEmailMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class AuthController extends Controller
{
    // GOOGLE AUTH
    public function googleAuth(Request $request)
    {
        $googleToken = $request->credential;

        $response = Http::get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $googleToken
        ]);

        if (!$response->successful()) {
            return response()->json(['message' => 'Invalid Google token'], 401);
        }

        $googleUser = $response->json();

        $user = User::where('email', $googleUser['email'])->first();

        if (!$user) {
            $user = User::create([
                'nom' => $googleUser['family_name'] ?? 'User',
                'prenom' => $googleUser['given_name'] ?? 'Google',
                'email' => $googleUser['email'],
                'password' => Hash::make('google_' . uniqid()),
                'avatar' => $googleUser['picture'] ?? null,
            ]);
        }

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // REGISTER
    public function register(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6|confirmed',
        ]);

        $user = User::create([
            'nom' => $request->nom,
            'prenom' => $request->prenom,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'email_verified_at' => now(),
            // 'verification_token' => Str::random(64),
        ]);

        // try {
        //     Mail::to($user->email)->send(new VerifyEmailMail($user, $user->verification_token));
        // } catch (\Exception $e) {
        //     // ignore - email will be resent later if needed
        // }

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'message' => 'Inscription réussie.',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    // LOGIN
    public function login(Request $request)
    {
        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect'
            ], 401);
        }

        $user = JWTAuth::user();

        // if (!$user->email_verified_at) {
        //     return response()->json([
        //         'message' => 'Veuillez confirmer votre email avant de vous connecter.',
        //         'email' => $user->email,
        //     ], 403);
        // }

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // GET USER
    public function me()
    {
        try {
            return response()->json(auth()->user());
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
    }

    // LOGOUT
   public function logout()
{
    try {
        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Failed to logout'
        ], 500);
    }
}

    // REFRESH TOKEN
    public function refresh()
    {
        return response()->json([
            'token' => JWTAuth::refresh()
        ]);
    }

   
}
