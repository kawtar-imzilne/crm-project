<?php

namespace App\Services;

use App\Mail\ResetPasswordMail;
use App\Models\PasswordReset;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetService
{
    public function createTokenForEmail(string $email): ?string
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            return null;
        }

        // Remove existing tokens
        PasswordReset::where('email', $email)->delete();

        $plainToken = Str::random(64);
        $hashed = Hash::make($plainToken);

        PasswordReset::create([
            'email' => $email,
            'token' => $hashed,
            'created_at' => Carbon::now(),
        ]);

        // Send email with plain token
        Mail::to($email)->send(new ResetPasswordMail($plainToken, $email));

        return $plainToken;
    }

    public function resetPassword(string $email, string $token, string $password): bool
    {
        $record = PasswordReset::where('email', $email)->first();
        if (! $record) {
            return false;
        }

        $expires = config('auth.passwords.users.expire', 60);
        $created = Carbon::parse($record->created_at);
        if (Carbon::now()->subMinutes($expires)->gt($created)) {
            // expired
            $record->delete();
            return false;
        }

        if (! Hash::check($token, $record->token)) {
            return false;
        }

        $user = User::where('email', $email)->first();
        if (! $user) {
            return false;
        }

        $user->password = Hash::make($password);
        $user->save();

        // Delete token after use
        $record->delete();

        return true;
    }
}
