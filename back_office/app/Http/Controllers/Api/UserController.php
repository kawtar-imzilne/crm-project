<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index()
    {
        $authUser = auth()->user();
        $users = User::when($authUser->role !== 'admin', fn($q) => $q->where('id', $authUser->id))
            ->select('id', 'nom', 'prenom', 'email', 'name', 'role', 'avatar_path', 'created_at')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => trim(($user->prenom ?? '') . ' ' . ($user->nom ?? '')) ?: $user->name ?: $user->email,
                    'nom' => $user->nom,
                    'prenom' => $user->prenom,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar_path' => $user->avatar_path,
                    'created_at' => $user->created_at?->format('Y-m-d H:i:s'),
                ];
            });

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'nullable|string|max:255',
            'prenom' => 'nullable|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => ['required', Rule::in(['admin', 'sales', 'support', 'viewer'])],
        ]);

        $user = User::create([
            'nom' => $validated['nom'] ?? null,
            'prenom' => $validated['prenom'] ?? null,
            'name' => trim(($validated['prenom'] ?? '') . ' ' . ($validated['nom'] ?? '')),
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur créé avec succès',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ], 201);
    }

    public function show(string $id)
    {
        $authUser = auth()->user();
        if ($authUser->role !== 'admin' && (int) $id !== (int) $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }
        $user = User::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'nom' => $user->nom,
                'prenom' => $user->prenom,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'avatar_path' => $user->avatar_path,
                'created_at' => $user->created_at?->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    public function update(Request $request, string $id)
    {
        $authUser = auth()->user();
        if ($authUser->role !== 'admin' && (int) $id !== (int) $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'nom' => 'nullable|string|max:255',
            'prenom' => 'nullable|string|max:255',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => 'nullable|string|min:6',
            'role' => ['required', Rule::in(['admin', 'sales', 'support', 'viewer'])],
        ]);

        $updateData = [
            'nom' => $validated['nom'] ?? $user->nom,
            'prenom' => $validated['prenom'] ?? $user->prenom,
            'email' => $validated['email'],
            'role' => $validated['role'],
        ];

        $updateData['name'] = trim(($updateData['prenom'] ?? '') . ' ' . ($updateData['nom'] ?? ''));

        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur mis à jour avec succès',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function destroy(string $id)
    {
        $authUser = auth()->user();
        if ($authUser->role !== 'admin') {
            return response()->json(['message' => 'Seuls les administrateurs peuvent supprimer des utilisateurs'], 403);
        }

        $user = User::findOrFail($id);

        if ($user->id === $authUser->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte'], 403);
        }

        if ($user->role === 'admin') {
            return response()->json(['message' => 'Impossible de supprimer un administrateur'], 403);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur supprimé avec succès',
        ]);
    }

    public function updateRole(Request $request, string $id)
    {
        if (auth()->user()->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Seuls les administrateurs peuvent modifier les rôles'], 403);
        }

        $validated = $request->validate([
            'role' => ['required', Rule::in(['admin', 'sales', 'support', 'viewer'])],
        ]);

        $user = User::findOrFail($id);
        $user->update(['role' => $validated['role']]);

        return response()->json([
            'success' => true,
            'message' => 'Rôle mis à jour avec succès',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'role' => $user->role,
            ],
        ]);
    }

    public function messagingUsers()
    {
        $users = User::select('id', 'nom', 'prenom', 'email', 'name', 'role', 'avatar_path')
            ->where('id', '!=', auth()->id())
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => trim(($user->prenom ?? '') . ' ' . ($user->nom ?? '')) ?: $user->name ?: $user->email,
                    'nom' => $user->nom,
                    'prenom' => $user->prenom,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar_path' => $user->avatar_path,
                ];
            });

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function roles()
    {
        $roles = Role::select('id', 'name', 'label', 'description')->get();

        return response()->json(['success' => true, 'data' => $roles]);
    }

    public function rolePermissions(string $roleName)
    {
        $role = Role::where('name', $roleName)->firstOrFail();
        $permissions = $role->permissions()->select('name', 'module', 'action', 'label')->get()->groupBy('module');

        return response()->json(['success' => true, 'data' => $permissions]);
    }

    public function updateRolePermissions(Request $request, string $roleName)
    {
        $role = Role::where('name', $roleName)->firstOrFail();

        $request->validate([
            'permissions' => 'required|array',
            'permissions.*' => 'exists:permissions,name',
        ]);

        $role->syncPermissions($request->permissions);

        return response()->json(['success' => true, 'message' => 'Permissions mises à jour avec succès']);
    }

    public function allPermissions()
    {
        $permissions = Permission::select('id', 'name', 'module', 'action', 'label')
            ->orderBy('module')
            ->orderBy('action')
            ->get()
            ->groupBy('module');

        return response()->json(['success' => true, 'data' => $permissions]);
    }
}
