<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class VerificationStatusMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, string $level = 'full'): Response
    {
        if (!Auth::check()) {
            return $next($request);
        }

        $user = Auth::user();

        switch ($level) {
            case 'email':
                if (!$user->email_verified_at) {
                    return redirect()->route('verification.notice')->with([
                        'warning' => 'Please verify your email address to access this feature.'
                    ]);
                }
                break;

            case 'phone':
                if (!$user->phone_verified) {
                    return redirect()->route('verification.notice')->with([
                        'warning' => 'Please verify your phone number to access this feature.'
                    ]);
                }
                break;

            case 'full':
            default:
                if (!$user->isVerified()) {
                    return redirect()->route('verification.notice')->with([
                        'warning' => 'Please complete your account verification to access this feature.'
                    ]);
                }
                break;
        }

        return $next($request);
    }
}
