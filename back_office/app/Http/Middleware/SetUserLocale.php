<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetUserLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user) {
            if ($user->language && in_array($user->language, ['fr', 'en', 'es', 'ar'])) {
                App::setLocale($user->language);
            }

            if ($user->timezone) {
                config(['app.timezone' => $user->timezone]);
                date_default_timezone_set($user->timezone);
            }
        }

        return $next($request);
    }
}
