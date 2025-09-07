<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Session\TokenMismatchException;
use Symfony\Component\HttpFoundation\Response;

class ApiCsrfMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip CSRF check for GET requests
        if ($request->isMethod('GET')) {
            return $next($request);
        }

        // Check if the request has a valid CSRF token
        if (!$this->tokensMatch($request)) {
            throw new TokenMismatchException('CSRF token mismatch.');
        }

        return $next($request);
    }

    /**
     * Determine if the session and input CSRF tokens match.
     */
    protected function tokensMatch(Request $request): bool
    {
        $sessionToken = $request->session()->token();
        $token = $request->input('_token') ?: $request->header('X-CSRF-TOKEN');

        if (!$token && $request->header('X-XSRF-TOKEN')) {
            $token = urldecode($request->header('X-XSRF-TOKEN'));
        }

        return is_string($sessionToken) && is_string($token) && hash_equals($sessionToken, $token);
    }
}
