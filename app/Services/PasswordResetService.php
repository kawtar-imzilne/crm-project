<?php

namespace App\Services;

use App\Mail\PasswordChangedByAdminMail;
use App\Mail\PasswordResetRequestMail;
use App\Mail\ResetPasswordMail;
use App\Mail\VerificationCodeMail;
use App\Models\PasswordReset;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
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

        PasswordReset::where('email', $email)->delete();

        if ($user->role === 'admin') {
            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $hashed = Hash::make($code);

            PasswordReset::create([
                'email' => $email,
                'token' => $hashed,
                'type' => 'code',
                'created_at' => Carbon::now(),
            ]);

            try {
                Mail::to($email)->send(new VerificationCodeMail($code, $email));
            } catch (\Exception $e) {
                Log::warning('Failed to send verification code to ' . $email . ' - ' . $e->getMessage());
            }

            return 'code';
        }

        $hashed = Hash::make('request_' . Str::random(8));

        PasswordReset::create([
            'email' => $email,
            'token' => $hashed,
            'type' => 'request',
            'created_at' => Carbon::now(),
        ]);

        try {
            Mail::to($email)->send(new ResetPasswordMail('', $email, true));
        } catch (\Exception $e) {
            Log::warning('Failed to send reset notification to ' . $email . ' - ' . $e->getMessage());
        }

        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            try {
                Mail::to($admin->email)->send(new PasswordResetRequestMail(
                    $user->name,
                    $email,
                    $admin->email
                ));
            } catch (\Exception $e) {
                Log::warning('Failed to send password reset request to admin: ' . $admin->email . ' - ' . $e->getMessage());
            }
        }

        return 'request';
    }

    public function verifyCode(string $email, string $code): bool
    {
        $record = PasswordReset::where('email', $email)
            ->where('type', 'code')
            ->where('used', false)
            ->first();

        if (! $record) {
            return false;
        }

        $expires = config('auth.passwords.users.expire', 60);
        $created = Carbon::parse($record->created_at);
        if (Carbon::now()->subMinutes($expires)->gt($created)) {
            $record->delete();
            return false;
        }

        if (! Hash::check($code, $record->token)) {
            return false;
        }

        $record->used = true;
        $record->save();

        return true;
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
            $record->delete();
            return false;
        }

        if (! $record->used) {
            if (! Hash::check($token, $record->token)) {
                return false;
            }
        }

        $user = User::where('email', $email)->first();
        if (! $user) {
            return false;
        }

        $user->password = Hash::make($password);
        $user->save();

        $record->delete();

        return true;
    }

    public function adminChangePassword(int $userId, string $newPassword): bool
    {
        $user = User::find($userId);
        if (! $user) {
            return false;
        }

        $user->password = Hash::make($newPassword);
        $user->save();

        try {
            Mail::to($user->email)->send(new PasswordChangedByAdminMail($newPassword, $user->name));
        } catch (\Exception $e) {
            Log::warning('Failed to send password changed email to ' . $user->email . ' - ' . $e->getMessage());
        }

        PasswordReset::where('email', $user->email)->where('type', 'request')->delete();

        return true;
    }

    public function getPasswordResetRequests(): array
    {
        $records = PasswordReset::where('type', 'request')
            ->where('used', false)
            ->where('created_at', '>=', Carbon::now()->subMinutes(config('auth.passwords.users.expire', 60)))
            ->get();

        $result = [];
        foreach ($records as $record) {
            $user = User::where('email', $record->email)->first();
            if ($user) {
                $result[] = [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'requested_at' => $record->created_at,
                ];
            }
        }

        return $result;
    }
}
