<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureEmailIsVerified
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Only check verification for authenticated users
        if (Auth::check()) {
            $user = Auth::user();
            
            // Skip verification check for verification notice page to prevent redirect loop
            if ($request->routeIs('verification.notice')) {
                return $next($request);
            }
            
            // If user is not fully verified, redirect to verification notice
            if (!$user->isVerified()) {
                // Store verification status in session
                $request->session()->put([
                    'verification_user_id' => $user->id,
                    'verification_email' => $user->email,
                    'verification_phone' => $user->phone,
                    'email_verified' => $user->email_verified_at !== null,
                    'phone_verified' => $user->phone_verified,
                ]);
                
                return redirect()->route('verification.notice')->with([
                    'warning' => 'Please complete your verification to access this page.'
                ]);
            }
        }

        return $next($request);
    }
}
