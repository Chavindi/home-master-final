<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class IsLaborer
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated
        if (!Auth::check()) {
            return redirect()->route('login')->with([
                'error' => 'Please log in to access this page.'
            ]);
        }

        $user = Auth::user();

        // Ensure role relationship is loaded
        if (!$user->relationLoaded('role')) {
            $user->load('role');
        }

        // Check if user has laborer role
        if (!$user->role || $user->role->name !== 'laborer') {
            // Logout the user and redirect to login with error message
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            
            return redirect()->route('login')->with([
                'error' => 'Access denied. This page is only for laborers. You have been logged out.'
            ]);
        }

        // Check if laborer profile exists and is active
        if (!$user->laborerProfile || $user->status !== 'active') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            
            return redirect()->route('login')->with([
                'error' => 'Your laborer account is not active or profile is incomplete. Please contact support.'
            ]);
        }

        return $next($request);
    }
}
