<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SettingsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'language' => $user->language ?? 'fr',
            'currency' => $user->currency ?? 'MAD',
            'timezone' => $user->timezone ?? 'Africa/Casablanca',
            'date_format' => $user->date_format ?? 'DD/MM/YYYY',
        ]);
    }

    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'language' => ['required', 'string', 'in:fr,en,es,ar'],
            'currency' => ['required', 'string', 'in:MAD,EUR,USD'],
            'timezone' => ['required', 'string', 'timezone'],
            'date_format' => ['required', 'string', 'in:DD/MM/YYYY,MM/DD/YYYY,YYYY-MM-DD'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $user->forceFill($validator->validated())->save();

        return response()->json([
            'message' => 'Paramètres mis à jour avec succès.',
            'settings' => [
                'language' => $user->language,
                'currency' => $user->currency,
                'timezone' => $user->timezone,
                'date_format' => $user->date_format,
            ],
        ]);
    }
}
