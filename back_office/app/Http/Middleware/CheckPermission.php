<?php

namespace App\Http\Middleware;

use App\Models\Role;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        // Admin bypass — full access
        if ($user->role === 'admin') {
            return $next($request);
        }

        // Map role to permissions via config array (fast, no DB query per request)
        $rolePermissions = config("permissions-map.{$user->role}", []);

        if (! in_array($permission, $rolePermissions, true)) {
            return response()->json(['message' => 'Accès interdit – permission requise: ' . $permission], 403);
        }

        return $next($request);
    }
}
