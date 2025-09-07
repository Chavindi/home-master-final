<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureVerificationIsComplete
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
            
            // If user is not verified at all, redirect to verification notice
            if (!$user->email_verified_at && !$user->phone_verified) {
                // Store verification info in session
                $request->session()->put([
                    'verification_user_id' => $user->id,
                    'verification_email' => $user->email,
                    'verification_phone' => $user->phone,
                ]);
                
                return redirect()->route('verification.notice')->with([
                    'warning' => 'Please complete your account verification to access all features.'
                ]);
            }
            
            // If user is partially verified, allow access but show warning
            if (!$user->isVerified()) {
                // Add a flash message to inform user about incomplete verification
                if (!$request->session()->has('verification_warning_shown')) {
                    $request->session()->flash('warning', 'Your account verification is incomplete. Some features may be limited.');
                    $request->session()->put('verification_warning_shown', true);
                }
            }
        }

        return $next($request);
    }
}
