<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class ApiAuthenticate extends Middleware
{
    protected function redirectTo(Request $request): ?string
    {
        if ($request->expectsJson() || $request->is('api/*') || str_starts_with($request->path(), 'api')) {
            return null;
        }

        return route('login');
    }

    protected function unauthenticated($request, array $guards)
    {
        if ($request->expectsJson() || $request->is('api/*') || str_starts_with($request->path(), 'api')) {
            return response()->json([
                'message' => 'Unauthenticated. Please login via /api/login',
            ], 401);
        }

        return parent::unauthenticated($request, $guards);
    }
}