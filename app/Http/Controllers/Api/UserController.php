<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = User::select('id', 'nom', 'prenom', 'email', 'name')->get()->map(function ($user) {
            return [
                'id' => $user->id,
                'name' => trim(($user->prenom ?? '') . ' ' . ($user->nom ?? '')) ?: $user->name ?: $user->email,
                'nom' => $user->nom,
                'prenom' => $user->prenom,
                'email' => $user->email,
            ];
        });

        return response()->json($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
